const crypto = require('crypto');

function sanitizePakistaniPhone(phone) {
  if (!phone || typeof phone !== 'string') return null;
  let cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
  if (cleaned.startsWith('0092')) {
    cleaned = cleaned.substring(2);
  }
  if (cleaned.startsWith('923') && cleaned.length === 12) {
    return cleaned;
  }
  if (cleaned.startsWith('03') && cleaned.length === 11) {
    return cleaned;
  }
  if (cleaned.startsWith('3') && cleaned.length === 10) {
    return '0' + cleaned;
  }
  return null;
}

module.exports = {
  async checkout(ctx) {
    const ip = ctx.ip || '127.0.0.1';

    // Rate Limiting on checkout: max 5 checkout requests per minute
    const rateLimited = strapi.service('api::order.rate-limiter')?.isRateLimited(`checkout:${ip}`, 5, 60000);
    if (rateLimited) {
      return ctx.tooManyRequests('Too many checkout attempts from this IP. Please try again after a minute.');
    }

    const { customer_name, customer_email, customer_phone, shipping_address, city, items, payment_method } = ctx.request.body || {};

    if (!customer_name || !customer_email || !customer_phone || !shipping_address || !city || !items || !payment_method) {
      return ctx.badRequest('Missing required fields for checkout.');
    }

    // Input sanitization and validation
    const sanitizer = strapi.service('api::order.sanitizer');
    const sanitizedName = sanitizer.sanitizeString(customer_name);
    const sanitizedAddress = sanitizer.sanitizeString(shipping_address);
    const sanitizedCity = sanitizer.sanitizeString(city);

    if (!sanitizedName || !sanitizedAddress || !sanitizedCity) {
      return ctx.badRequest('Customer name, shipping address, and city cannot be empty or contain malformed characters.');
    }

    if (!sanitizer.validateEmail(customer_email)) {
      return ctx.badRequest('Invalid customer email address.');
    }

    const sanitizedPhone = sanitizePakistaniPhone(customer_phone);
    if (!sanitizedPhone) {
      return ctx.badRequest('Invalid customer phone number. Must be a valid Pakistani phone format (e.g. 03xxxxxxxxx or 923xxxxxxxxx).');
    }

    const validatedItems = sanitizer.validateItems(items);
    if (!validatedItems) {
      return ctx.badRequest('Invalid order items. Product IDs and quantities must be positive integers, and quantities cannot be negative or decimal.');
    }

    if (payment_method !== 'cod' && payment_method !== 'payfast') {
      return ctx.badRequest('Payment method must be either "cod" or "payfast".');
    }

    // 1. Establish atomic database transaction
    const trx = await strapi.db.connection.transaction();

    try {
      let totalAmount = 0;
      const verifiedItems = [];

      for (const item of validatedItems) {
        // Safe row locking: SELECT FOR UPDATE
        const [product] = await trx('products')
          .where({ id: item.product_id })
          .select('id', 'stock', 'price')
          .forUpdate();

        if (!product) {
          throw new Error(`Product ID ${item.product_id} not found.`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for product ID ${item.product_id}. Available: ${product.stock}`);
        }

        // Atomically update inventory
        const updatedStock = product.stock - item.quantity;
        await trx('products').where({ id: item.product_id }).update({ stock: updatedStock });

        totalAmount += product.price * item.quantity;
        verifiedItems.push({
          product_id: product.id,
          quantity: item.quantity,
          unit_price: product.price
        });
      }

      // 2. Insert order safely inside the active transaction lock
      const insertPayload = {
        customer_name: sanitizedName,
        customer_email,
        customer_phone: sanitizedPhone,
        shipping_address: sanitizedAddress,
        city: sanitizedCity,
        items: JSON.stringify(verifiedItems),
        total_amount: totalAmount,
        payment_method,
        payment_status: 'pending',
        order_status: payment_method === 'cod' ? 'confirmed' : 'pending',
        published_at: new Date(),
        created_at: new Date(),
        updated_at: new Date()
      };

      const insertRes = await trx('orders')
        .insert(insertPayload)
        .returning('id');

      let orderId;
      if (Array.isArray(insertRes)) {
        const first = insertRes[0];
        if (first && typeof first === 'object') {
          orderId = first.id || Object.values(first)[0];
        } else {
          orderId = first;
        }
      } else if (insertRes && typeof insertRes === 'object') {
        orderId = insertRes.id || Object.values(insertRes)[0];
      } else {
        orderId = insertRes;
      }

      if (!orderId) {
        throw new Error('Failed to retrieve Order ID after insertion.');
      }

      // Associate user relation if user is authenticated
      const userId = ctx.state.user ? ctx.state.user.id : null;
      if (userId) {
        try {
          await trx('orders_user_links').insert({
            order_id: orderId,
            user_id: userId
          });
        } catch (linkErr) {
          // Fallback or warning if schema has variance, keeping transaction alive
          if (strapi.log) {
            strapi.log.warn(`[Checkout] Failed to link order ${orderId} with user ${userId}: ${linkErr.message}`);
          }
        }
      }

      await trx.commit();

      const createdOrder = await strapi.entityService.findOne('api::order.order', orderId, {
        populate: ['user']
      });

      // 3. Conditional Logistics / Payment Routing
      if (payment_method === 'cod') {
        // Instant automated courier dispatch for Cash on Delivery
        await strapi.service('api::order.postex').bookShipment(createdOrder);
        // Refresh order to get updated tracking number
        const updatedOrder = await strapi.entityService.findOne('api::order.order', orderId);
        return ctx.send({
          success: true,
          order: updatedOrder,
          message: "COD Order Placed and Auto-booked on PostEx"
        });
      } else {
        // Handle online checkout processing setup
        const payfastPayload = await strapi.service('api::order.payfast').generatePaymentPayload(createdOrder);
        return ctx.send({
          success: true,
          order: createdOrder,
          payment_url: payfastPayload.url
        });
      }

    } catch (err) {
      await trx.rollback();
      return ctx.badRequest(err.message);
    }
  },

  async payfastWebhook(ctx) {
    const ip = ctx.ip || '127.0.0.1';

    // Rate Limiting on webhook: max 10 requests per minute
    const rateLimited = strapi.service('api::order.rate-limiter')?.isRateLimited(`webhook:${ip}`, 10, 60000);
    if (rateLimited) {
      return ctx.tooManyRequests('Too many webhook notification attempts from this IP.');
    }

    const data = ctx.request.body || {};
    const { signature, m_payment_id, payment_status } = data;

    if (!signature || !m_payment_id) {
      return ctx.badRequest('Missing signature or m_payment_id in payload.');
    }

    const dataForVerification = { ...data };
    delete dataForVerification.signature;

    const isValid = strapi.service('api::order.payfast').verifyWebhookSignature(dataForVerification, signature);
    if (!isValid) {
      return ctx.unauthorized('Invalid payment notification signature.');
    }

    const isSuccess = payment_status === 'COMPLETE' || payment_status === 'success' || payment_status === 'paid' || payment_status === '00';

    if (isSuccess) {
      const orderId = parseInt(m_payment_id, 10);
      const order = await strapi.entityService.findOne('api::order.order', orderId);

      if (!order) {
        return ctx.notFound(`Order with ID ${orderId} not found.`);
      }

      if (order.payment_status !== 'paid') {
        const updatedOrder = await strapi.entityService.update('api::order.order', orderId, {
          data: {
            payment_status: 'paid',
            order_status: 'confirmed'
          }
        });

        // Pass execution to PostEx booking service instantly
        await strapi.service('api::order.postex').bookShipment(updatedOrder);

        const finalOrder = await strapi.entityService.findOne('api::order.order', orderId);

        return ctx.send({
          success: true,
          order: finalOrder,
          message: 'Payment verified and order automatically booked on PostEx.'
        });
      } else {
        return ctx.send({
          success: true,
          order,
          message: 'Order was already processed.'
        });
      }
    } else {
      const orderId = parseInt(m_payment_id, 10);
      const updatedOrder = await strapi.entityService.update('api::order.order', orderId, {
        data: {
          payment_status: 'failed'
        }
      });
      return ctx.send({
        success: false,
        order: updatedOrder,
        message: 'Payment status indicates failure.'
      });
    }
  },

  async myOrders(ctx) {
    const user = ctx.state.user;
    if (!user) {
      return ctx.unauthorized('You must be logged in to view your order history.');
    }

    const orders = await strapi.entityService.findMany('api::order.order', {
      filters: { user: user.id },
      sort: { created_at: 'desc' }
    });

    return ctx.send({
      success: true,
      orders
    });
  }
};
