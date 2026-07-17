const xssRegex = /<[^>]*>/g;

module.exports = () => ({
  sanitizeString(val) {
    if (!val || typeof val !== 'string') return '';
    // Strip HTML tags to prevent XSS
    let clean = val.replace(xssRegex, '');
    // Trim
    return clean.trim();
  },

  validateEmail(email) {
    if (!email || typeof email !== 'string') return false;
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  validateItems(items) {
    if (!Array.isArray(items)) return null;

    const validated = [];
    for (const item of items) {
      const productId = parseInt(item.product_id, 10);
      const quantity = parseInt(item.quantity, 10);

      // Validate positive integers
      if (isNaN(productId) || productId <= 0) {
        return null;
      }
      if (isNaN(quantity) || quantity <= 0 || quantity !== item.quantity) {
        // Reject negative, zero, float, or malformed quantities
        return null;
      }

      validated.push({
        product_id: productId,
        quantity: quantity
      });
    }

    return validated;
  }
});
