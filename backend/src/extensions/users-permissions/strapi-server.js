module.exports = (plugin) => {
  const originalCallback = plugin.controllers.auth.callback;

  plugin.controllers.auth.callback = async (ctx) => {
    const ip = ctx.ip || '127.0.0.1';
    const bruteForce = strapi.service('api::order.brute-force');

    if (bruteForce && bruteForce.isLockedOut(ip)) {
      return ctx.badRequest('Too many failed login attempts. Your IP has been temporarily locked out.');
    }

    try {
      await originalCallback(ctx);

      // If response is successful, reset failures
      if (ctx.status >= 200 && ctx.status < 300) {
        if (bruteForce) bruteForce.resetFailures(ip);
      } else {
        // Response indicates failure (e.g., bad request or unauthorized)
        if (bruteForce) bruteForce.recordFailure(ip);
      }
    } catch (err) {
      if (bruteForce) bruteForce.recordFailure(ip);
      throw err;
    }
  };

  return plugin;
};
