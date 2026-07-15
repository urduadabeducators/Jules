import { factories } from '@strapi/strapi';
import crypto from 'crypto';

function sanitizeAndValidatePakistaniPhone(phone: string): string {
  if (!phone) {
    throw new Error('Customer phone is required.');
  }
  const sanitized = phone.replace(/\D/g, '');

  const is92Format = /^923\d{9}$/.test(sanitized);
  const is03Format = /^03\d{9}$/.test(sanitized);

  if (!is92Format && !is03Format) {
    throw new Error('Invalid Pakistani phone number format. Expected format like 03xxxxxxxxx or 923xxxxxxxxx.');
  }

  return sanitized;
}

export default factories.createCoreController('api::order.order', ({ strapi }) => ({
  async checkout(ctx) {
    const {
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      city,
      items,
      payment_method
    } = ctx.request.body || {};

    if (!customer_name || !customer_email || !customer_phone || !shipping_address || !city || !items || !payment_method) {
      return ctx.badRequest('Missing required fields.');
    }

    if (!Array.isArray(items) || items.length === 0) {
      return ctx.badRequest('Items array cannot be empty.');
    }

    // Validate phone number
    let sanitizedPhone: string;
    try {
      sanitizedPhone = sanitizeAndValidatePakistaniPhone(customer_phone);
    } catch (err: any) {
      return ctx.badRequest(err.message);
    }

    // Establish atomic database transaction
    const trx = await strapi.db.connection.transaction();

    try {
      let totalAmount = 0;
      const verifiedItems = [];

      for (const item of items) {
        if (!item.product_id || !item.quantity || item.quantity <= 0) {
          throw new Error('Invalid product_id or quantity in items.');
        }

        // Lock row: SELECT FOR UPDATE
        let product;
        if (typeof item.product_id === 'number') {
          product = await trx('products')
            .where({ id: item.product_id })
            .select('id', 'stock', 'price', 'document_id')
            .forUpdate()
            .first();
        } else {
          product = await trx('products')
            .where({ document_id: item.product_id })
            .select('id', 'stock', 'price', 'document_id')
            .forUpdate()
            .first();
        }

        if (!product) {
          throw new Error(`Product ID ${item.product_id} not found.`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for product ID ${item.product_id}. Available: ${product.stock}`);
        }

        // Decrement atomically
        const updatedStock = product.stock - item.quantity;
        await trx('products').where({ id: product.id }).update({ stock: updatedStock });

        totalAmount += Number(product.price) * Number(item.quantity);
        verifiedItems.push({
          product_id: product.id,
          quantity: Number(item.quantity),
          unit_price: Number(product.price)
        });
      }

      // Generate a document_id for Strapi v5
      const documentId = crypto.randomBytes(12).toString('hex');

      const [orderId] = await trx('orders').insert({
        document_id: documentId,
        customer_name,
        customer_email,
        customer_phone: sanitizedPhone,
        shipping_address,
        city,
        items: JSON.stringify(verifiedItems),
        total_amount: totalAmount,
        payment_method,
        payment_status: 'pending',
        order_status: payment_method === 'cod' ? 'confirmed' : 'pending',
        created_at: new Date(),
        updated_at: new Date(),
        published_at: new Date()
      });

      await trx.commit();

      // Retrieve the newly created order
      const createdOrder = await strapi.db.query('api::order.order').findOne({
        where: {
          $or: [
            { id: orderId },
            { documentId: documentId }
          ]
        }
      });

      if (!createdOrder) {
        throw new Error('Failed to retrieve the created order.');
      }

      if (payment_method === 'cod') {
        // Book shipment immediately
        await strapi.service('api::order.postex').bookShipment(createdOrder);
        // Fetch order again to return it with tracking code populated
        const updatedOrder = await strapi.db.query('api::order.order').findOne({
          where: { id: createdOrder.id }
        });
        return ctx.send({
          success: true,
          order: updatedOrder,
          message: 'COD Order Placed and Auto-booked on PostEx'
        });
      } else {
        // Handle PayFast setup
        const payfastPayload = await strapi.service('api::order.payfast').generatePaymentPayload(createdOrder);
        return ctx.send({
          success: true,
          order: createdOrder,
          payment_url: payfastPayload.url
        });
      }

    } catch (err: any) {
      await trx.rollback();
      return ctx.badRequest(err.message);
    }
  },

  async payfastWebhook(ctx) {
    const body = ctx.request.body || {};
    const securePassphrase = process.env.PAYFAST_SECURE_PASS_PHRASE || process.env.SECURE_PASS_PHRASE || 'secret_pass';

    // Verify verification signature
    const isValidSignature = await strapi.service('api::order.payfast').verifyWebhookSignature(body, securePassphrase);
    if (!isValidSignature) {
      return ctx.unauthorized('Invalid PayFast signature.');
    }

    const orderId = body.order_id || body.custom_str1;
    if (!orderId) {
      return ctx.badRequest('Missing order reference.');
    }

    const order = await strapi.db.query('api::order.order').findOne({
      where: {
        $or: [
          { id: Number(orderId) || 0 },
          { documentId: String(orderId) }
        ]
      }
    });

    if (!order) {
      return ctx.notFound('Order not found.');
    }

    // Idempotency: Check if the order is already processed/paid
    if (order.payment_status === 'paid' || order.order_status === 'confirmed') {
      return ctx.send({ success: true, message: 'Order already processed/paid.' });
    }

    // Check payment status from PayFast notification
    const paymentStatus = body.payment_status || body.status;
    const isSuccess = paymentStatus === 'COMPLETE' || paymentStatus === 'paid' || paymentStatus === 'success';

    if (isSuccess) {
      // Update order status to paid and confirmed
      await strapi.db.query('api::order.order').update({
        where: { id: order.id },
        data: {
          payment_status: 'paid',
          order_status: 'confirmed',
          updated_at: new Date()
        }
      });

      // Retrieve updated order
      const updatedOrder = await strapi.db.query('api::order.order').findOne({
        where: { id: order.id }
      });

      // Pass execution to PostEx courier booking
      await strapi.service('api::order.postex').bookShipment(updatedOrder);

      return ctx.send({ success: true, message: 'Payment verified and order confirmed.' });
    } else {
      // Update payment status to failed
      await strapi.db.query('api::order.order').update({
        where: { id: order.id },
        data: {
          payment_status: 'failed',
          updated_at: new Date()
        }
      });
      return ctx.send({ success: false, message: 'Payment failed.' });
    }
  }
}));
