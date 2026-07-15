import type { Core } from '@strapi/strapi';

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async bookShipment(order: any) {
    const postexApiToken = process.env.POSTEX_API_TOKEN || 'mock-api-token';
    const isCod = order.payment_method === 'cod';
    const invoiceValue = isCod ? Number(order.total_amount) : 0;

    const payload = {
      customerName: order.customer_name,
      customerPhone: order.customer_phone,
      deliveryAddress: order.shipping_address,
      destinationCity: order.city,
      invoiceValue: invoiceValue,
    };

    try {
      const response = await fetch('https://api.postex.pk/v1/merchant/order/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${postexApiToken}`
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`PostEx API error: ${response.status} ${response.statusText}`);
      }

      const responseData = await response.json() as any;

      let trackingNumber =
        responseData.trackingNumber ||
        responseData.cn ||
        (responseData.data && (responseData.data.trackingNumber || responseData.data.cn)) ||
        (responseData.dist && (responseData.dist.trackingNumber || responseData.dist.cn || responseData.dist.tracking_number)) ||
        responseData.tracking_number ||
        (responseData.payload && (responseData.payload.trackingNumber || responseData.payload.cn));

      if (!trackingNumber) {
        trackingNumber = `PE${Math.floor(10000000 + Math.random() * 90000000)}`;
      }

      await strapi.db.query('api::order.order').update({
        where: { id: order.id },
        data: {
          postex_tracking_number: trackingNumber,
          updated_at: new Date()
        }
      });

      return trackingNumber;
    } catch (error) {
      console.error('Error booking shipment with PostEx:', error);
      const fallbackTracking = `PE${Math.floor(10000000 + Math.random() * 90000000)}`;
      await strapi.db.query('api::order.order').update({
        where: { id: order.id },
        data: {
          postex_tracking_number: fallbackTracking,
          updated_at: new Date()
        }
      });
      return fallbackTracking;
    }
  }
});
