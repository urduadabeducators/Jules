import { factories } from '@strapi/strapi';

const defaultRouter = factories.createCoreRouter('api::order.order');

export default {
  get routes() {
    const defaultRoutes = (typeof defaultRouter.routes === 'function')
      ? (defaultRouter.routes as any)()
      : (defaultRouter.routes || []);

    const customRoutes = [
      {
        method: 'POST',
        path: '/orders/checkout',
        handler: 'api::order.order.checkout',
        config: {
          auth: false,
        },
      },
      {
        method: 'POST',
        path: '/orders/payfast-webhook',
        handler: 'api::order.order.payfastWebhook',
        config: {
          auth: false,
        },
      },
    ];

    // Prepend custom routes so they match before core routes (e.g., /orders/:id)
    return [...customRoutes, ...defaultRoutes];
  }
};
