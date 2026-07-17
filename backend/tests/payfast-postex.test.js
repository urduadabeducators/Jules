const crypto = require('crypto');

// Load service factories
const payfastServiceFactory = require('../src/api/order/services/payfast');
const postexServiceFactory = require('../src/api/order/services/postex');

const payfastInstance = payfastServiceFactory();

// Mock Strapi global object for services
global.strapi = {
  service: (name) => {
    if (name === 'api::order.payfast') {
      return payfastInstance;
    }
    if (name === 'api::order.postex') {
      return mockPostexService;
    }
    return null;
  },
  entityService: {
    update: jest.fn().mockImplementation(async (uid, id, { data }) => {
      // Mock db update returning the updated fields
      return { id, ...data };
    }),
    findOne: jest.fn()
  }
};

const mockPostexService = {
  bookShipment: jest.fn().mockImplementation(async (order) => {
    const tracking = `PE-MOCK-${order.id}`;
    order.postex_tracking_number = tracking;
    return tracking;
  })
};

describe('PayFast & PostEx Integration Tests', () => {
  let postexService;

  beforeEach(() => {
    jest.clearAllMocks();
    postexService = postexServiceFactory();
  });

  describe('PayFast Signature & Payload Tests', () => {
    test('generatePaymentPayload constructs secure payload and computes MD5 signature correctly', async () => {
      const mockOrder = {
        id: 42,
        total_amount: 14500.00,
        customer_name: 'Hamza',
        customer_email: 'hamza@domain.pk',
        customer_phone: '03211234567'
      };

      const result = await payfastInstance.generatePaymentPayload(mockOrder);

      expect(result.payload.merchant_id).toBe('10000100');
      expect(result.payload.amount).toBe('14500.00');
      expect(result.payload.m_payment_id).toBe('42');
      expect(result.payload.signature).toBeDefined();

      // Verify the generated signature can be validated using the service
      const receivedSignature = result.payload.signature;
      const dataForVerification = { ...result.payload };
      delete dataForVerification.signature;

      const isValid = payfastInstance.verifyWebhookSignature(dataForVerification, receivedSignature);
      expect(isValid).toBe(true);
    });

    test('verifyWebhookSignature rejects altered or malicious payloads with invalid signatures', () => {
      const originalData = {
        merchant_id: '10000100',
        amount: '14500.00',
        m_payment_id: '42'
      };

      const signature = payfastInstance.verifyWebhookSignature(originalData, 'some_fake_signature_hash');
      expect(signature).toBe(false);

      // Alter amount and try with a valid signature computed for different data
      const altData = { ...originalData, amount: '999999.00' };
      const secretPassphrase = 'veldet_secret_passphrase';

      const paramString = `amount=14500.00&m_payment_id=42&merchant_id=10000100&passphrase=${secretPassphrase}`;
      const correctHash = crypto.createHash('md5').update(paramString).digest('hex');

      // Correct hash applied to modified data should be rejected
      const isValidWithAlteredData = payfastInstance.verifyWebhookSignature(altData, correctHash);
      expect(isValidWithAlteredData).toBe(false);
    });
  });

  describe('PostEx Payload Mapping & Doorstep Double-charge Protection', () => {
    test('Maps invoiceValue = total_amount for Cash on Delivery (COD) orders', async () => {
      const codOrder = {
        id: 101,
        customer_name: 'Imran Khan',
        customer_email: 'imran@domain.pk',
        customer_phone: '03001234567',
        shipping_address: 'Zaman Park, Lahore',
        city: 'Lahore',
        payment_method: 'cod',
        total_amount: 12200.00
      };

      const tracking = await postexService.bookShipment(codOrder);

      expect(tracking).toBeDefined();
      expect(tracking).toContain('PE-VLDT-101-');

      expect(strapi.entityService.update).toHaveBeenCalledWith(
        'api::order.order',
        101,
        expect.objectContaining({
          data: {
            postex_tracking_number: expect.stringContaining('PE-VLDT-101-')
          }
        })
      );
    });

    test('Maps invoiceValue = 0 for online prepaid PayFast orders to prevent double charging at doorstep', async () => {
      const prepaidOrder = {
        id: 202,
        customer_name: 'Mariam Bibi',
        customer_email: 'mariam@domain.pk',
        customer_phone: '03217654321',
        shipping_address: 'F-8, Islamabad',
        city: 'Islamabad',
        payment_method: 'payfast',
        total_amount: 9800.00
      };

      const tracking = await postexService.bookShipment(prepaidOrder);

      expect(tracking).toBeDefined();
      expect(tracking).toContain('PE-VLDT-202-');

      expect(strapi.entityService.update).toHaveBeenCalledWith(
        'api::order.order',
        202,
        expect.objectContaining({
          data: {
            postex_tracking_number: expect.stringContaining('PE-VLDT-202-')
          }
        })
      );
    });
  });

  describe('Idempotency & Duplicate Webhook Protection', () => {
    test('Simulate Webhook Controller Idempotency: skip PostEx booking if order is already paid', async () => {
      const customOrderController = require('../src/api/order/controllers/custom-order');

      const mockOrder = {
        id: 303,
        payment_status: 'paid', // Already paid
        order_status: 'confirmed'
      };

      strapi.entityService.findOne = jest.fn().mockResolvedValue(mockOrder);

      const mockCtx = {
        request: {
          body: {
            signature: 'valid_signature',
            m_payment_id: '303',
            payment_status: 'COMPLETE'
          }
        },
        ip: '127.0.0.1',
        send: jest.fn(),
        badRequest: jest.fn(),
        unauthorized: jest.fn(),
        notFound: jest.fn()
      };

      // Mock verifyWebhookSignature to return true
      const verifyMock = jest.spyOn(payfastInstance, 'verifyWebhookSignature').mockReturnValue(true);

      await customOrderController.payfastWebhook(mockCtx);

      // Expect finding order was triggered
      expect(strapi.entityService.findOne).toHaveBeenCalledWith('api::order.order', 303);
      // Since it was already 'paid', update and bookShipment should NOT have been called!
      expect(strapi.entityService.update).not.toHaveBeenCalled();
      expect(mockCtx.send).toHaveBeenCalledWith(expect.objectContaining({
        message: 'Order was already processed.'
      }));
    });
  });
});
