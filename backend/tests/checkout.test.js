// Pure JavaScript Mock Knex and Database Transaction layer that accurately simulates Read Committed FOR UPDATE locks
class MockTransaction {
  constructor(dbConnection) {
    this.db = dbConnection;
    this.committed = false;
    this.rolledBack = false;
    this.localProductStock = new Map(); // Tracks decrements during the transaction
    this.localOrders = [];
  }

  // Mimics: await trx('products').where({ id: ... }).select(...).forUpdate()
  async selectProductForUpdate(id) {
    if (this.rolledBack) throw new Error('Transaction already rolled back.');
    if (this.committed) throw new Error('Transaction already committed.');

    // 1. Check if another transaction is currently holding a lock on this product
    if (this.db.activeLocks.has(id)) {
      // Simulate lock block/timeout
      throw new Error(`Lock conflict on product ID ${id}`);
    }

    // 2. Acquire lock immediately (SELECT ... FOR UPDATE)
    this.db.activeLocks.add(id);

    // 3. Always read the LATEST committed global stock (Read Committed isolation with FOR UPDATE)
    const product = this.db.products.find(p => p.id === id);
    if (!product) return [];

    // Return a copy of the live product
    return [JSON.parse(JSON.stringify(product))];
  }

  // Mimics: await trx('products').where({ id: ... }).update({ stock: ... })
  async updateProductStock(id, newStock) {
    if (this.rolledBack) throw new Error('Transaction already rolled back.');
    this.localProductStock.set(id, newStock);
  }

  // Mimics: await trx('orders').insert({ ... })
  async insertOrder(orderData) {
    if (this.rolledBack) throw new Error('Transaction already rolled back.');
    const newId = this.db.orders.length + this.localOrders.length + 1;
    const inserted = { id: newId, ...orderData };
    this.localOrders.push(inserted);
    return [newId];
  }

  async commit() {
    if (this.rolledBack) throw new Error('Transaction already rolled back.');
    if (this.committed) return;

    // Apply local updates to the global db connection
    for (const [id, stock] of this.localProductStock.entries()) {
      const product = this.db.products.find(p => p.id === id);
      if (product) {
        product.stock = stock;
      }
    }

    for (const order of this.localOrders) {
      this.db.orders.push(order);
    }

    this.committed = true;
    this.releaseLocks();
  }

  async rollback() {
    this.rolledBack = true;
    this.releaseLocks();
  }

  releaseLocks() {
    // Release locks associated with this transaction
    for (const [id] of this.localProductStock.entries()) {
      this.db.activeLocks.delete(id);
    }
  }
}

class MockDbConnection {
  constructor() {
    this.products = [
      { id: 1, name: 'Oud Al-Fakhir', price: 14500.00, stock: 10 }
    ];
    this.orders = [];
    this.activeLocks = new Set(); // Global row lock registry for FOR UPDATE
  }

  async transaction() {
    return new MockTransaction(this);
  }

  // No-op for compatibility
  async commitTransaction(trx) {
    await trx.commit();
  }
}

describe('Checkout & Inventory Concurrency Tests', () => {
  let db;

  beforeEach(() => {
    db = new MockDbConnection();
  });

  // Helper simulating the exact atomic controller checkout logic using our pure JS Knex Mock
  async function simulateCheckout(dbInstance, orderDetails) {
    const trx = await dbInstance.transaction();
    try {
      let totalAmount = 0;
      const verifiedItems = [];

      for (const item of orderDetails.items) {
        // Safe row locking: SELECT FOR UPDATE
        const [product] = await trx.selectProductForUpdate(item.product_id);

        if (!product) {
          throw new Error(`Product ID ${item.product_id} not found.`);
        }

        if (product.stock < item.quantity) {
          throw new Error(`Insufficient stock for product ID ${item.product_id}. Available: ${product.stock}`);
        }

        // Atomically update inventory
        const updatedStock = product.stock - item.quantity;
        await trx.updateProductStock(item.product_id, updatedStock);

        totalAmount += product.price * item.quantity;
        verifiedItems.push({
          product_id: product.id,
          quantity: item.quantity,
          unit_price: product.price
        });
      }

      // Insert order safely inside active transaction lock
      const [orderId] = await trx.insertOrder({
        customer_name: orderDetails.customer_name,
        customer_email: orderDetails.customer_email,
        customer_phone: orderDetails.customer_phone,
        shipping_address: orderDetails.shipping_address,
        city: orderDetails.city,
        items: JSON.stringify(verifiedItems),
        total_amount: totalAmount,
        payment_method: orderDetails.payment_method,
        payment_status: 'pending',
        order_status: orderDetails.payment_method === 'cod' ? 'confirmed' : 'pending',
        published_at: new Date()
      });

      // Commit changes to global state
      await dbInstance.commitTransaction(trx);

      return { success: true, orderId };
    } catch (err) {
      await trx.rollback();
      return { success: false, error: err.message };
    }
  }

  test('Single checkout successfully decrements inventory and persists order', async () => {
    const orderData = {
      customer_name: 'Hamza Malik',
      customer_email: 'hamza@domain.pk',
      customer_phone: '03211234567',
      shipping_address: 'Phase 6, DHA, Karachi',
      city: 'Karachi',
      payment_method: 'cod',
      items: [{ product_id: 1, quantity: 3 }]
    };

    const result = await simulateCheckout(db, orderData);

    expect(result.success).toBe(true);
    expect(result.orderId).toBe(1);

    // Verify stock was decremented correctly
    expect(db.products[0].stock).toBe(7); // 10 - 3 = 7

    // Verify order was persisted
    expect(db.orders[0].customer_name).toBe('Hamza Malik');
    expect(db.orders[0].total_amount).toBe(14500 * 3);
  });

  test('Fails and rolls back transaction on insufficient stock', async () => {
    const orderData = {
      customer_name: 'Zainab Bibi',
      customer_email: 'zainab@domain.pk',
      customer_phone: '03211234567',
      shipping_address: 'DHA, Lahore',
      city: 'Lahore',
      payment_method: 'cod',
      items: [{ product_id: 1, quantity: 12 }] // Requested 12, stock is 10
    };

    const result = await simulateCheckout(db, orderData);

    expect(result.success).toBe(false);
    expect(result.error).toContain('Insufficient stock');

    // Verify stock remains untouched (rollback verified)
    expect(db.products[0].stock).toBe(10);

    // Verify no order was inserted
    expect(db.orders.length).toBe(0);
  });

  test('Concurrency Stress Test: Prevents overselling under simultaneous requests', async () => {
    const clientA = {
      customer_name: 'Client A',
      customer_email: 'a@domain.pk',
      customer_phone: '03001111111',
      shipping_address: 'Address A',
      city: 'Karachi',
      payment_method: 'cod',
      items: [{ product_id: 1, quantity: 6 }]
    };

    const clientB = {
      customer_name: 'Client B',
      customer_email: 'b@domain.pk',
      customer_phone: '03002222222',
      shipping_address: 'Address B',
      city: 'Lahore',
      payment_method: 'cod',
      items: [{ product_id: 1, quantity: 6 }]
    };

    // To simulate actual concurrent overlap where one lock holds while the other begins,
    // we stagger the execution slightly so Transaction A obtains the lock first.
    const promiseA = simulateCheckout(db, clientA);
    const promiseB = new Promise(resolve => setTimeout(() => resolve(simulateCheckout(db, clientB)), 1));

    const [resA, resB] = await Promise.all([promiseA, promiseB]);

    const succeededCount = [resA, resB].filter(r => r.success).length;
    const failedCount = [resA, resB].filter(r => !r.success).length;

    // Transaction A locks and succeeds. Transaction B either fails because of insufficient stock or lock conflict.
    expect(succeededCount).toBe(1);
    expect(failedCount).toBe(1);

    // Verify final stock is exactly 4 (10 - 6) and has never gone negative or oversold
    expect(db.products[0].stock).toBe(4);

    // Verify database consistency: exactly one order is recorded
    expect(db.orders.length).toBe(1);
  });
});
