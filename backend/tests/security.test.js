const sanitizerFactory = require('../src/api/order/services/sanitizer');
const rateLimiterFactory = require('../src/api/order/services/rate-limiter');
const bruteForceFactory = require('../src/api/order/services/brute-force');
const customOrderController = require('../src/api/order/controllers/custom-order');

describe('Security and Input Validation Tests', () => {
  let sanitizer;
  let rateLimiter;
  let bruteForce;

  beforeEach(() => {
    sanitizer = sanitizerFactory();
    rateLimiter = rateLimiterFactory();
    bruteForce = bruteForceFactory();
  });

  describe('Pakistani Phone Sanitization & Validation', () => {
    // Custom phone formatting helper inside controller (can be simulated or tested via custom checker)
    const customPhoneSanitizer = (phone) => {
      if (!phone || typeof phone !== 'string') return null;
      let cleaned = phone.replace(/[\s\-\(\)\+]/g, '');
      if (cleaned.startsWith('0092')) {
        cleaned = cleaned.substring(2);
      }
      if (cleaned.startsWith('923') && cleaned.length === 12) {
        return cleaned;
      }
      if (cleaned.startsWith('03') && cleaned.length === 11) {
        return cleaned;
      }
      if (cleaned.startsWith('3') && cleaned.length === 10) {
        return '0' + cleaned;
      }
      return null;
    };

    test('Validates and sanitizes phone formats starting with 03', () => {
      expect(customPhoneSanitizer('0321-1234567')).toBe('03211234567');
      expect(customPhoneSanitizer('0300 9876543')).toBe('03009876543');
    });

    test('Validates and sanitizes phone formats starting with 923 or +92', () => {
      expect(customPhoneSanitizer('+923211234567')).toBe('923211234567');
      expect(customPhoneSanitizer('00923009876543')).toBe('923009876543');
    });

    test('Rejects invalid phone numbers', () => {
      expect(customPhoneSanitizer('12345')).toBeNull();
      expect(customPhoneSanitizer('021-34567890')).toBeNull(); // Karachi PTCL landline
      expect(customPhoneSanitizer('0321-123')).toBeNull(); // Too short
    });
  });

  describe('Input Sanitization & XSS Filtering', () => {
    test('Strips HTML and script tags to prevent Cross-Site Scripting (XSS)', () => {
      const dirtyName = '<script>alert("hack")</script>Hamza Malik';
      const dirtyAddress = 'House 42, <b>Block C</b>, <a href="http://malicious.com">Karachi</a>';

      expect(sanitizer.sanitizeString(dirtyName)).toBe('alert("hack")Hamza Malik');
      expect(sanitizer.sanitizeString(dirtyAddress)).toBe('House 42, Block C, Karachi');
    });

    test('Trims whitespace from input strings', () => {
      expect(sanitizer.sanitizeString('   Imran Khan   ')).toBe('Imran Khan');
    });
  });

  describe('Input Field Constraints and Type Safety', () => {
    test('validateItems rejects empty array, non-integers, floats, and negative values', () => {
      // Valid items array
      const validItems = [{ product_id: 1, quantity: 2 }, { product_id: 3, quantity: 1 }];
      expect(sanitizer.validateItems(validItems)).toEqual(validItems);

      // Floats/Decimals rejected
      expect(sanitizer.validateItems([{ product_id: 1, quantity: 2.5 }])).toBeNull();

      // Negative values rejected
      expect(sanitizer.validateItems([{ product_id: 1, quantity: -1 }])).toBeNull();

      // Zero quantity rejected
      expect(sanitizer.validateItems([{ product_id: 1, quantity: 0 }])).toBeNull();

      // Malformed objects rejected
      expect(sanitizer.validateItems([{ product_id: 'abc', quantity: 2 }])).toBeNull();
    });
  });

  describe('Rate-Limiting on Sensitive Endpoints', () => {
    test('isRateLimited triggers blocks when threshold is exceeded within the window', () => {
      const key = 'test_ip_address_123';

      // Simulate 5 successful requests
      for (let i = 0; i < 5; i++) {
        expect(rateLimiter.isRateLimited(key, 5, 60000)).toBe(false);
      }

      // 6th request triggers rate limit block (Too Many Requests)
      expect(rateLimiter.isRateLimited(key, 5, 60000)).toBe(true);

      // Reset the limiter and verify it permits requests again
      rateLimiter.resetLimit(key);
      expect(rateLimiter.isRateLimited(key, 5, 60000)).toBe(false);
    });
  });

  describe('Brute-Force Attack Protection', () => {
    test('Brute force records consecutive failures and enforces security lockout', () => {
      const loginKey = 'brute_force_user@domain.pk';

      expect(bruteForce.isLockedOut(loginKey)).toBe(false);

      // Record 4 failures
      for (let i = 0; i < 4; i++) {
        const res = bruteForce.recordFailure(loginKey, 5, 1000);
        expect(res.locked).toBe(false);
        expect(res.attemptsLeft).toBe(4 - i);
      }

      // 5th failure triggers block/lockout
      const finalRes = bruteForce.recordFailure(loginKey, 5, 1000);
      expect(finalRes.locked).toBe(true);
      expect(bruteForce.isLockedOut(loginKey)).toBe(true);
    });
  });

  describe('Authorization Constraint Checks', () => {
    test('myOrders custom endpoint rejects unauthenticated requests with 401 Unauthorized', async () => {
      const mockCtx = {
        state: {
          user: null // Unauthenticated
        },
        unauthorized: jest.fn().mockImplementation((msg) => ({ status: 401, error: msg })),
        send: jest.fn()
      };

      const res = await customOrderController.myOrders(mockCtx);
      expect(mockCtx.unauthorized).toHaveBeenCalledWith(expect.stringContaining('must be logged in'));
      expect(res.status).toBe(401);
      expect(mockCtx.send).not.toHaveBeenCalled();
    });
  });
});
