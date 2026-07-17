const rateLimitStore = new Map();

// Periodic cleanup of expired limit entries every 5 minutes to prevent memory leaks
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitStore.entries()) {
      if (now > record.resetTime) {
        rateLimitStore.delete(key);
      }
    }
  }, 5 * 60 * 1000).unref(); // unref so it doesn't block process exit in tests
}

module.exports = () => ({
  isRateLimited(key, limit = 5, windowMs = 60000) {
    const now = Date.now();
    const record = rateLimitStore.get(key);

    if (!record) {
      rateLimitStore.set(key, {
        count: 1,
        resetTime: now + windowMs
      });
      return false;
    }

    if (now > record.resetTime) {
      record.count = 1;
      record.resetTime = now + windowMs;
      return false;
    }

    record.count += 1;
    if (record.count > limit) {
      return true;
    }

    return false;
  },

  resetLimit(key) {
    rateLimitStore.delete(key);
  }
});
