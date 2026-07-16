import type { Core } from '@strapi/strapi';
import crypto from 'crypto';

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  generatePaymentPayload(order: any) {
    const merchantId = process.env.PAYFAST_MERCHANT_ID || process.env.MERCHANT_ID || '12345';
    const securePassphrase = process.env.PAYFAST_SECURE_PASS_PHRASE || process.env.SECURE_PASS_PHRASE || 'secret_pass';

    const payload: Record<string, any> = {
      merchant_id: merchantId,
      amount: Number(order.total_amount).toFixed(2),
      order_id: String(order.id),
      currency: 'PKR',
      customer_name: order.customer_name,
      customer_email: order.customer_email,
      customer_phone: order.customer_phone,
    };

    const keys = Object.keys(payload)
      .filter(key => payload[key] !== undefined && payload[key] !== null && payload[key] !== '')
      .sort();

    let paramString = keys.map(key => {
      const val = encodeURIComponent(String(payload[key])).replace(/%20/g, '+');
      return `${key}=${val}`;
    }).join('&');

    if (securePassphrase) {
      paramString += `&passphrase=${encodeURIComponent(securePassphrase).replace(/%20/g, '+')}`;
    }

    const signature = crypto.createHash('md5').update(paramString).digest('hex');
    payload.signature = signature;

    const queryString = Object.keys(payload)
      .map(key => `${key}=${encodeURIComponent(String(payload[key]))}`)
      .join('&');

    const redirectUrl = `https://sandbox.payfast.co/pay?${queryString}`;

    return {
      url: redirectUrl,
      payload
    };
  },

  verifyWebhookSignature(body: any, securePassphrase?: string) {
    const receivedSignature = body.signature;
    if (!receivedSignature) {
      return false;
    }

    const keys = Object.keys(body)
      .filter(key => key !== 'signature' && body[key] !== undefined && body[key] !== null && body[key] !== '')
      .sort();

    let paramString = keys.map(key => {
      const val = encodeURIComponent(String(body[key])).replace(/%20/g, '+');
      return `${key}=${val}`;
    }).join('&');

    if (securePassphrase) {
      paramString += `&passphrase=${encodeURIComponent(securePassphrase).replace(/%20/g, '+')}`;
    }

    const calculatedSignature = crypto.createHash('md5').update(paramString).digest('hex');

    // Secure constant-time comparison to prevent timing attacks
    const bufCalc = Buffer.from(calculatedSignature);
    const bufRecv = Buffer.from(receivedSignature);
    if (bufCalc.length !== bufRecv.length) {
      return false;
    }
    return crypto.timingSafeEqual(bufCalc, bufRecv);
  }
});
