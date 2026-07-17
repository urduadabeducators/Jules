module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/orders/checkout',
      handler: 'custom-order.checkout',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'POST',
      path: '/orders/payfast-webhook',
      handler: 'custom-order.payfastWebhook',
      config: {
        policies: [],
        middlewares: []
      }
    },
    {
      method: 'GET',
      path: '/orders/my-orders',
      handler: 'custom-order.myOrders',
      config: {
        policies: [],
        middlewares: []
      }
    }
  ]
};
