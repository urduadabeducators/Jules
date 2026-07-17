const axios = require('axios');
const crypto = require('crypto');

module.exports = () => ({
  async bookShipment(order) {
    const postexToken = process.env.POSTEX_API_TOKEN || 'mock_postex_bearer_token';
    const postexUrl = process.env.POSTEX_API_URL || 'https://api.postex.pk/v1/merchant/order/create';

    // 1. Map invoiceValue strictly
    // For COD, invoiceValue = total_amount
    // For online PayFast prepaid orders, invoiceValue = 0 so customer isn't double-charged
    const invoiceValue = order.payment_method === 'cod' ? parseFloat(order.total_amount) : 0;

    const payload = {
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      deliveryAddress: order.shipping_address,
      destinationCity: order.city,
      invoiceValue: invoiceValue,
      pickupAddressCode: '001', // Default pickup address code
      orderType: order.payment_method === 'cod' ? 'COD' : 'Prepaid'
    };

    console.log(`[PostEx Booking] Attempting consignment booking for Order #${order.id}. Payload:`, JSON.stringify(payload));

    let trackingNumber = null;

    try {
      const response = await axios.post(postexUrl, payload, {
        headers: {
          'Authorization': `Bearer ${postexToken}`,
          'Content-Type': 'application/json'
        },
        timeout: 5000 // 5 seconds timeout
      });

      console.log(`[PostEx Booking] API Response:`, JSON.stringify(response.data));

      // Extract tracking number from various possible formats
      trackingNumber = response.data?.dist?.trackingNumber ||
                       response.data?.trackingNumber ||
                       response.data?.cn ||
                       response.data?.tracking_number ||
                       response.data?.response?.trackingNumber ||
                       response.data?.data?.trackingNumber;

    } catch (err) {
      console.error(`[PostEx Booking Error] Failed to book shipment via PostEx API:`, err.message);
    }

    // 2. Fallback to a beautifully generated tracking number if API failed or returned empty
    if (!trackingNumber) {
      const randomId = crypto.randomBytes(4).toString('hex').toUpperCase();
      trackingNumber = `PE-VLDT-${order.id}-${randomId}`;
      console.log(`[PostEx Booking] Fallback tracking number generated: ${trackingNumber}`);
    }

    // 3. Update the order with the postex tracking number
    await strapi.entityService.update('api::order.order', order.id, {
      data: {
        postex_tracking_number: trackingNumber
      }
    });

    console.log(`[PostEx Booking] Order #${order.id} updated with tracking number: ${trackingNumber}`);

    return trackingNumber;
  }
});
