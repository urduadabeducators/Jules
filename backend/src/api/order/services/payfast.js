const crypto = require('crypto');

function generateSignature(data, passphrase) {
  const keys = Object.keys(data).filter(k => k !== 'signature').sort();
  let pfParamString = '';
  for (let key of keys) {
    if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
      pfParamString += `${key}=${encodeURIComponent(data[key].toString().trim()).replace(/%20/g, '+')}&`;
    }
  }
  if (passphrase) {
    pfParamString += `passphrase=${encodeURIComponent(passphrase.trim()).replace(/%20/g, '+')}`;
  } else {
    pfParamString = pfParamString.substring(0, pfParamString.length - 1);
  }
  return crypto.createHash('md5').update(pfParamString).digest('hex');
}

module.exports = () => ({
  async generatePaymentPayload(order) {
    const merchantId = process.env.PAYFAST_MERCHANT_ID || '10000100';
    const passphrase = process.env.PAYFAST_SECURE_PASS_PHRASE || 'veldet_secret_passphrase';
    const payfastUrl = process.env.PAYFAST_URL || 'https://sandbox.payfast.co.za/eng/process';

    const payload = {
      merchant_id: merchantId,
      amount: parseFloat(order.total_amount).toFixed(2),
      item_name: `Veldet Luxury Perfume Order #${order.id}`,
      m_payment_id: order.id.toString(),
      customer_name: order.customer_name,
      customer_email: order.customer_email,
      customer_phone: order.customer_phone
    };

    const signature = generateSignature(payload, passphrase);
    payload.signature = signature;

    // Build the secure redirection URL
    const queryParams = new URLSearchParams(payload).toString();
    const redirectionUrl = `${payfastUrl}?${queryParams}`;

    return {
      payload,
      url: redirectionUrl
    };
  },

  verifyWebhookSignature(data, receivedSignature) {
    const passphrase = process.env.PAYFAST_SECURE_PASS_PHRASE || 'veldet_secret_passphrase';
    const computed = generateSignature(data, passphrase);
    return computed === receivedSignature;
  }
});
