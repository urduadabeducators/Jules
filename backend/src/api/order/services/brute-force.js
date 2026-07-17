const failureStore = new Map();

module.exports = () => ({
  isLockedOut(key) {
    const record = failureStore.get(key);
    if (!record) return false;

    const now = Date.now();
    if (record.lockoutUntil && now < record.lockoutUntil) {
      return true;
    }

    // Lockout expired, reset lockout state but keep count for warning
    if (record.lockoutUntil && now >= record.lockoutUntil) {
      record.lockoutUntil = null;
      record.count = 0;
    }

    return false;
  },

  recordFailure(key, maxFailures = 5, lockoutMs = 15 * 60 * 1000) {
    const now = Date.now();
    let record = failureStore.get(key);

    if (!record) {
      record = { count: 1, lockoutUntil: null };
      failureStore.set(key, record);
      return { locked: false, attemptsLeft: maxFailures - 1 };
    }

    record.count += 1;
    if (record.count >= maxFailures) {
      record.lockoutUntil = now + lockoutMs;
      return { locked: true, attemptsLeft: 0, lockoutUntil: record.lockoutUntil };
    }

    return { locked: false, attemptsLeft: maxFailures - record.count };
  },

  resetFailures(key) {
    failureStore.delete(key);
  }
});
