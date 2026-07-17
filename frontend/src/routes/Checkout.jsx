import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../AppContext';
import { ShoppingBag, CreditCard, Truck, ShieldAlert, CheckCircle } from 'lucide-react';

export default function Checkout() {
  const { cart, getCartTotal, placeOrder, updateCartQuantity, removeFromCart, user } = useApp();
  const navigate = useNavigate();

  // Form states
  const [name, setName] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(null);

  const totalAmount = getCartTotal();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setOrderSuccess(null);

    if (cart.length === 0) {
      setError('Your shopping bag is empty.');
      return;
    }

    if (!name || !email || !phone || !address || !city) {
      setError('Please fill in all customer delivery fields.');
      return;
    }

    setIsSubmitting(true);

    const orderData = {
      customer_name: name,
      customer_email: email,
      customer_phone: phone,
      shipping_address: address,
      city: city,
      payment_method: paymentMethod
    };

    const res = await placeOrder(orderData);
    setIsSubmitting(false);

    if (res.success) {
      setOrderSuccess(res.order);
      // If payfast, handle redirection
      if (paymentMethod === 'payfast' && res.order.payment_url) {
        setTimeout(() => {
          window.location.href = res.order.payment_url;
        }, 2000);
      }
    } else {
      setError(res.error || 'Failed to complete checkout transaction.');
    }
  };

  if (orderSuccess) {
    return (
      <div style={{
        backgroundColor: '#0B0D17',
        color: '#F5F5F7',
        minHeight: '80vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '2rem'
      }}>
        <div style={{
          backgroundColor: '#0E111E',
          border: '1px solid rgba(212, 175, 55, 0.25)',
          borderRadius: '4px',
          padding: '3rem 2.5rem',
          maxWidth: '550px',
          textAlign: 'center'
        }}>
          <CheckCircle size={60} style={{ color: '#D4AF37', margin: '0 auto 1.5rem auto' }} />
          <h1 style={{ fontFamily: "'Times New Roman', serif", fontSize: '2.2rem', color: '#D4AF37', margin: '0 0 1rem 0' }}>Order Placed!</h1>

          <p style={{ fontSize: '1.05rem', color: '#A0A5B5', lineHeight: '1.6', marginBottom: '2rem' }}>
            Thank you for shopping with Veldet. Your order <strong>#{orderSuccess.id}</strong> has been received successfully.
          </p>

          {paymentMethod === 'cod' ? (
            <div style={{ backgroundColor: '#16192B', padding: '1.2rem', borderRadius: '4px', marginBottom: '2rem', borderLeft: '3px solid #D4AF37', textAlign: 'left' }}>
              <p style={{ margin: '0 0 0.5rem 0', fontWeight: 'bold', color: '#F5F5F7' }}>Cash on Delivery Booking Details:</p>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#A0A5B5' }}>
                Your order is confirmed and automatically booked with PostEx for lightning-fast dispatch.<br />
                Tracking Number: <strong style={{ color: '#D4AF37' }}>{orderSuccess.postex_tracking_number || 'Pending'}</strong>
              </p>
            </div>
          ) : (
            <div style={{ backgroundColor: '#16192B', padding: '1.2rem', borderRadius: '4px', marginBottom: '2rem', borderLeft: '3px solid #00BFFF', textAlign: 'left' }}>
              <p style={{ margin: '0 0 0.5rem 0', fontWeight: 'bold', color: '#F5F5F7' }}>Redirecting to PayFast Secure Gateway...</p>
              <p style={{ margin: 0, fontSize: '0.9rem', color: '#A0A5B5' }}>
                Please do not close this window. You will be redirected shortly to complete your online prepaid transaction. Once paid, your PostEx shipment will book automatically.
              </p>
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link to="/profile" style={{
              backgroundColor: '#D4AF37',
              color: '#0B0D17',
              padding: '0.8rem 1.5rem',
              textDecoration: 'none',
              fontWeight: 'bold',
              letterSpacing: '0.05em'
            }}>View Order History</Link>
            <Link to="/" style={{
              backgroundColor: 'transparent',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#F5F5F7',
              padding: '0.8rem 1.5rem',
              textDecoration: 'none',
              fontWeight: 'bold'
            }}>Return Home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: '#0B0D17', minHeight: '100vh', color: '#F5F5F7', padding: '4rem 2rem' }}>
      <main style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ fontFamily: "'Times New Roman', serif", fontSize: '2.5rem', color: '#D4AF37', marginBottom: '3rem' }}>
          Your Fragrance Bag
        </h1>

        {cart.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '5rem 2rem', border: '1px dashed rgba(255, 255, 255, 0.1)', borderRadius: '4px' }}>
            <ShoppingBag size={50} style={{ color: '#D4AF37', margin: '0 auto 1.5rem auto', opacity: 0.6 }} />
            <p style={{ fontSize: '1.1rem', color: '#A0A5B5', marginBottom: '2rem' }}>Your shopping bag is empty.</p>
            <Link to="/" style={{
              backgroundColor: '#D4AF37',
              color: '#0B0D17',
              padding: '1rem 2.5rem',
              textDecoration: 'none',
              fontWeight: 'bold',
              letterSpacing: '0.1em'
            }}>Discover Scents</Link>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1.2fr 0.8fr',
            gap: '4rem'
          }}>
            {/* Left: Checkout Form */}
            <section aria-label="Customer Delivery Details">
              <div style={{
                backgroundColor: '#0E111E',
                border: '1px solid rgba(212, 175, 55, 0.15)',
                padding: '2.5rem',
                borderRadius: '4px'
              }}>
                <h2 style={{ fontFamily: "'Times New Roman', serif", fontSize: '1.6rem', color: '#D4AF37', marginBottom: '2rem' }}>
                  Delivery Details
                </h2>

                {error && (
                  <div style={{
                    backgroundColor: 'rgba(255, 107, 107, 0.1)',
                    border: '1px solid rgba(255, 107, 107, 0.3)',
                    color: '#FF6B6B',
                    padding: '0.8rem',
                    borderRadius: '2px',
                    marginBottom: '1.5rem',
                    fontSize: '0.85rem'
                  }}>
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div>
                      <label htmlFor="customer_name" style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: '#A0A5B5', marginBottom: '0.4rem' }}>Full Name</label>
                      <input
                        id="customer_name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        style={{ width: '100%', padding: '0.8rem', backgroundColor: '#16192B', border: '1px solid rgba(255,255,255,0.1)', color: '#F5F5F7', borderRadius: '2px', boxSizing: 'border-box' }}
                        placeholder="Hamza Ahmed"
                      />
                    </div>
                    <div>
                      <label htmlFor="customer_email" style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: '#A0A5B5', marginBottom: '0.4rem' }}>Email Address</label>
                      <input
                        id="customer_email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={{ width: '100%', padding: '0.8rem', backgroundColor: '#16192B', border: '1px solid rgba(255,255,255,0.1)', color: '#F5F5F7', borderRadius: '2px', boxSizing: 'border-box' }}
                        placeholder="hamza@domain.pk"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="customer_phone" style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: '#A0A5B5', marginBottom: '0.4rem' }}>Pakistani Contact Phone</label>
                    <input
                      id="customer_phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      style={{ width: '100%', padding: '0.8rem', backgroundColor: '#16192B', border: '1px solid rgba(255,255,255,0.1)', color: '#F5F5F7', borderRadius: '2px', boxSizing: 'border-box' }}
                      placeholder="e.g. 03211234567 or 923211234567"
                    />
                    <small style={{ color: '#888', display: 'block', marginTop: '0.3rem' }}>Validated format: 03xxxxxxxxx or 923xxxxxxxxx</small>
                  </div>

                  <div>
                    <label htmlFor="shipping_address" style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: '#A0A5B5', marginBottom: '0.4rem' }}>Complete Delivery Address</label>
                    <textarea
                      id="shipping_address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                      rows={3}
                      style={{ width: '100%', padding: '0.8rem', backgroundColor: '#16192B', border: '1px solid rgba(255,255,255,0.1)', color: '#F5F5F7', borderRadius: '2px', boxSizing: 'border-box', resize: 'vertical' }}
                      placeholder="House/Apartment #, Street, Block, Area"
                    />
                  </div>

                  <div>
                    <label htmlFor="city" style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: '#A0A5B5', marginBottom: '0.4rem' }}>Destination City</label>
                    <input
                      id="city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      required
                      style={{ width: '100%', padding: '0.8rem', backgroundColor: '#16192B', border: '1px solid rgba(255,255,255,0.1)', color: '#F5F5F7', borderRadius: '2px', boxSizing: 'border-box' }}
                      placeholder="e.g. Karachi, Lahore, Islamabad"
                    />
                  </div>

                  {/* Payment Methods */}
                  <div style={{ marginTop: '1rem' }}>
                    <span style={{ display: 'block', fontSize: '0.8rem', textTransform: 'uppercase', color: '#A0A5B5', marginBottom: '0.8rem' }}>Payment Method</span>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                      <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        backgroundColor: paymentMethod === 'cod' ? 'rgba(212,175,55,0.08)' : '#16192B',
                        border: paymentMethod === 'cod' ? '1px solid #D4AF37' : '1px solid rgba(255,255,255,0.05)',
                        padding: '1.2rem',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}>
                        <input
                          type="radio"
                          name="payment_method"
                          value="cod"
                          checked={paymentMethod === 'cod'}
                          onChange={() => setPaymentMethod('cod')}
                          style={{ accentColor: '#D4AF37' }}
                        />
                        <div>
                          <span style={{ display: 'block', fontWeight: 'bold', fontSize: '0.95rem' }}><Truck size={16} style={{ display: 'inline', marginRight: '0.4rem' }} /> Cash on Delivery</span>
                          <small style={{ color: '#888' }}>Pay in cash at doorstep. Instant PostEx dispatch.</small>
                        </div>
                      </label>

                      <label style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        backgroundColor: paymentMethod === 'payfast' ? 'rgba(212,175,55,0.08)' : '#16192B',
                        border: paymentMethod === 'payfast' ? '1px solid #D4AF37' : '1px solid rgba(255,255,255,0.05)',
                        padding: '1.2rem',
                        borderRadius: '4px',
                        cursor: 'pointer'
                      }}>
                        <input
                          type="radio"
                          name="payment_method"
                          value="payfast"
                          checked={paymentMethod === 'payfast'}
                          onChange={() => setPaymentMethod('payfast')}
                          style={{ accentColor: '#D4AF37' }}
                        />
                        <div>
                          <span style={{ display: 'block', fontWeight: 'bold', fontSize: '0.95rem' }}><CreditCard size={16} style={{ display: 'inline', marginRight: '0.4rem' }} /> Online via PayFast</span>
                          <small style={{ color: '#888' }}>Prepay securely via card/wallet. Double-charge prevention.</small>
                        </div>
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{
                      backgroundColor: '#D4AF37',
                      color: '#0B0D17',
                      border: 'none',
                      padding: '1.2rem',
                      fontSize: '1rem',
                      fontWeight: 'bold',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                      borderRadius: '2px',
                      marginTop: '1.5rem',
                      boxShadow: '0 4px 15px rgba(212,175,55,0.2)'
                    }}
                  >
                    {isSubmitting ? 'Processing Sillage Order...' : 'Finalize Reservation'}
                  </button>
                </form>
              </div>
            </section>

            {/* Right: Order Summary */}
            <section aria-label="Order Summary">
              <div style={{
                backgroundColor: '#0E111E',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                padding: '2.5rem',
                borderRadius: '4px',
                position: 'sticky',
                top: '120px'
              }}>
                <h2 style={{ fontFamily: "'Times New Roman', serif", fontSize: '1.6rem', color: '#D4AF37', marginBottom: '2rem' }}>
                  Order Summary
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2rem' }}>
                  {cart.map(item => (
                    <div key={item.product.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <strong style={{ display: 'block', color: '#F5F5F7' }}>{item.product.name}</strong>
                        <span style={{ fontSize: '0.8rem', color: '#A0A5B5' }}>Rs. {item.product.price.toLocaleString()} x {item.quantity}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {/* Inline quantity adjuster */}
                        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '2px', fontSize: '0.8rem' }}>
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                            style={{ backgroundColor: 'transparent', border: 'none', color: '#F5F5F7', padding: '2px 8px', cursor: 'pointer' }}
                            aria-label={`Decrease quantity of ${item.product.name}`}
                          >-</button>
                          <span style={{ padding: '0 4px' }}>{item.quantity}</span>
                          <button
                            onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                            style={{ backgroundColor: 'transparent', border: 'none', color: '#F5F5F7', padding: '2px 8px', cursor: 'pointer' }}
                            aria-label={`Increase quantity of ${item.product.name}`}
                          >+</button>
                        </div>
                        <span style={{ fontWeight: 'bold' }}>Rs. {(item.product.price * item.quantity).toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                    <span>Subtotal</span>
                    <span>Rs. {totalAmount.toLocaleString()}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', marginBottom: '1.5rem', color: '#51CF66' }}>
                    <span>Shipping</span>
                    <span>FREE</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.3rem', fontWeight: 'bold', color: '#D4AF37', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                    <span>Total PKR</span>
                    <span>Rs. {totalAmount.toLocaleString()}</span>
                  </div>
                </div>

                {/* Double-charging protection indicator */}
                <div style={{ marginTop: '2.5rem', padding: '1rem', backgroundColor: 'rgba(212,175,55,0.05)', borderRadius: '4px', border: '1px solid rgba(212,175,55,0.1)', display: 'flex', gap: '0.8rem', alignItems: 'flex-start' }}>
                  <ShieldAlert size={18} style={{ color: '#D4AF37', flexShrink: 0, marginTop: '2px' }} />
                  <p style={{ margin: 0, fontSize: '0.78rem', color: '#A0A5B5', lineHeight: '1.5' }}>
                    <strong>Automated double-charging protection is active:</strong> For PayFast transactions, PostEx consignment is automatically booked at <strong>strictly 0 invoice value</strong>, ensuring zero cash collections at doorstep.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
