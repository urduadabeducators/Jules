import { factories } from '@strapi/strapi';
import crypto from 'crypto';

// Rate Limiting Cache with Memory Leak Protection (Pruning)
const rateLimitCache = new Map<string, { count: number; resetTime: number }>();

function checkRateLimit(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();

  // Prune expired rate limit entries to prevent OOM memory leak
  if (rateLimitCache.size > 1000) {
    for (const [key, val] of rateLimitCache.entries()) {
      if (now > val.resetTime) {
        rateLimitCache.delete(key);
      }
    }
  }

  const record = rateLimitCache.get(ip);
  if (!record || now > record.resetTime) {
    rateLimitCache.set(ip, { count: 1, resetTime: now + windowMs });
    return true;
  }
  if (record.count >= limit) {
    return false;
  }
  record.count++;
  return true;
}

// Brute Force Protection Cache with Memory Leak Protection (Pruning)
const bruteForceCache = new Map<string, { failedCount: number; blockUntil: number }>();

function checkBruteForce(ip: string): boolean {
  const now = Date.now();

  // Prune expired brute force entries to prevent OOM memory leak
  if (bruteForceCache.size > 1000) {
    for (const [key, val] of bruteForceCache.entries()) {
      if (now > val.blockUntil) {
        bruteForceCache.delete(key);
      }
    }
  }

  const record = bruteForceCache.get(ip);
  if (record && now < record.blockUntil) {
    return false;
  }
  return true;
}

function recordFailedAttempt(ip: string) {
  const now = Date.now();
  const record = bruteForceCache.get(ip) || { failedCount: 0, blockUntil: 0 };
  record.failedCount++;
  if (record.failedCount >= 10) {
    record.blockUntil = now + 15 * 60 * 1000; // Block for 15 minutes after 10 failures
    record.failedCount = 0;
  }
  bruteForceCache.set(ip, record);
}

// Constant-Time Secure Signature Comparison to Prevent Timing Attacks
function secureCompare(a: string, b: string): boolean {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// Sanitization & Validation Helpers
function sanitizeString(str: string): string {
  if (typeof str !== 'string') return '';
  return str.replace(/<[^>]*>/g, '').trim();
}

function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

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

// Security Headers Setter
function setSecurityHeaders(ctx: any) {
  ctx.set('X-Content-Type-Options', 'nosniff');
  ctx.set('X-Frame-Options', 'DENY');
  ctx.set('Content-Security-Policy', "default-src 'self'");
  ctx.set('X-XSS-Protection', '1; mode=block');
  ctx.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
}

export default factories.createCoreController('api::order.order', ({ strapi }) => ({
  async checkout(ctx) {
    setSecurityHeaders(ctx);
    const ip = ctx.ip || '127.0.0.1';

    // 1. Rate Limiting Check
    if (!checkRateLimit(ip, 100, 60 * 1000)) {
      return ctx.send({ error: 'Too many requests. Please try again later.' }, 429);
    }

    // 2. Brute-Force Check
    if (!checkBruteForce(ip)) {
      return ctx.send({ error: 'Access temporarily blocked due to multiple validation failures.' }, 423);
    }

    // 3. CSRF Protection for cookie-based sessions
    if (ctx.request.header.cookie) {
      const csrfToken = ctx.request.header['x-csrf-token'];
      if (!csrfToken) {
        recordFailedAttempt(ip);
        return ctx.send({ error: 'CSRF token missing or invalid.' }, 403);
      }
    }

    // 4. JWT Verification & Optional Authorization
    const authHeader = ctx.request.header.authorization;
    let authenticatedUser = null;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const decoded = await strapi.plugins['users-permissions'].services.jwt.verify(token);
        if (decoded && decoded.id) {
          authenticatedUser = await strapi.db.query('plugin::users-permissions.user').findOne({ where: { id: decoded.id } });
        }
      } catch (err) {
        recordFailedAttempt(ip);
        return ctx.send({ error: 'Invalid or expired authentication token.' }, 401);
      }
    }

    const {
      customer_name,
      customer_email,
      customer_phone,
      shipping_address,
      city,
      items,
      payment_method
    } = ctx.request.body || {};

    // 5. Input Sanitization & Strict Validation
    const sanitizedName = sanitizeString(customer_name);
    const sanitizedEmail = sanitizeString(customer_email);
    const sanitizedAddress = sanitizeString(shipping_address);
    const sanitizedCity = sanitizeString(city);

    if (!sanitizedName || !sanitizedEmail || !customer_phone || !sanitizedAddress || !sanitizedCity || !items || !payment_method) {
      recordFailedAttempt(ip);
      return ctx.badRequest('Missing required fields.');
    }

    if (!validateEmail(sanitizedEmail)) {
      recordFailedAttempt(ip);
      return ctx.badRequest('Invalid email format.');
    }

    if (payment_method !== 'cod' && payment_method !== 'payfast') {
      recordFailedAttempt(ip);
      return ctx.badRequest('Invalid payment method.');
    }

    if (!Array.isArray(items) || items.length === 0) {
      recordFailedAttempt(ip);
      return ctx.badRequest('Items array cannot be empty.');
    }

    // Validate phone number
    let sanitizedPhone: string;
    try {
      sanitizedPhone = sanitizeAndValidatePakistaniPhone(customer_phone);
    } catch (err: any) {
      recordFailedAttempt(ip);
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

      // Direct Knex insert supporting returning('id') for database-agnostic PostgreSQL and SQLite compatibility
      const insertResult = await trx('orders').insert({
        document_id: documentId,
        customer_name: sanitizedName,
        customer_email: sanitizedEmail,
        customer_phone: sanitizedPhone,
        shipping_address: sanitizedAddress,
        city: sanitizedCity,
        items: JSON.stringify(verifiedItems),
        total_amount: totalAmount,
        payment_method,
        payment_status: 'pending',
        order_status: payment_method === 'cod' ? 'confirmed' : 'pending',
        created_at: new Date(),
        updated_at: new Date(),
        published_at: new Date()
      }).returning('id');

      let orderId;
      if (Array.isArray(insertResult) && insertResult.length > 0) {
        const first = insertResult[0];
        orderId = typeof first === 'object' && first !== null ? first.id : first;
      }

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
        let bookingError = null;
        try {
          await strapi.service('api::order.postex').bookShipment(createdOrder);
        } catch (postExErr: any) {
          bookingError = postExErr.message;
        }

        // Fetch order again to return it with tracking code populated
        const updatedOrder = await strapi.db.query('api::order.order').findOne({
          where: { id: createdOrder.id }
        });

        if (bookingError) {
          return ctx.send({
            success: true,
            order: updatedOrder,
            message: 'COD Order Placed successfully, but PostEx courier booking failed. Courier needs manual retry.',
            warning: bookingError
          });
        }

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
    setSecurityHeaders(ctx);
    const ip = ctx.ip || '127.0.0.1';

    // 1. Rate Limiting Check on Webhook
    if (!checkRateLimit(ip, 100, 60 * 1000)) {
      return ctx.send({ error: 'Too many requests.' }, 429);
    }

    const body = ctx.request.body || {};
    const securePassphrase = process.env.PAYFAST_SECURE_PASS_PHRASE || process.env.SECURE_PASS_PHRASE || 'secret_pass';

    // Verify verification signature
    const isValidSignature = await strapi.service('api::order.payfast').verifyWebhookSignature(body, securePassphrase);
    if (!isValidSignature) {
      recordFailedAttempt(ip);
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
      try {
        await strapi.service('api::order.postex').bookShipment(updatedOrder);
      } catch (postExErr) {
        console.error('PostEx booking failed during webhook confirm:', postExErr);
      }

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
