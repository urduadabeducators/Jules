import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import { Compass, User, Package, Calendar, Tag, ShieldCheck, ArrowRight, ExternalLink } from 'lucide-react';

export default function Profile() {
  const { user, orders, logout } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getPaymentStatusBadge = (status) => {
    switch (status) {
      case 'paid':
        return <span style={{ backgroundColor: 'rgba(81, 207, 102, 0.15)', color: '#51CF66', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>PAID</span>;
      case 'failed':
        return <span style={{ backgroundColor: 'rgba(255, 107, 107, 0.15)', color: '#FF6B6B', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>FAILED</span>;
      default:
        return <span style={{ backgroundColor: 'rgba(212, 175, 55, 0.15)', color: '#D4AF37', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>PENDING</span>;
    }
  };

  const getOrderStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <span style={{ backgroundColor: 'rgba(0, 191, 255, 0.15)', color: '#00BFFF', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>CONFIRMED</span>;
      case 'shipped':
        return <span style={{ backgroundColor: 'rgba(147, 112, 219, 0.15)', color: '#9370DB', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>SHIPPED</span>;
      case 'cancelled':
        return <span style={{ backgroundColor: 'rgba(136, 136, 136, 0.15)', color: '#888', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>CANCELLED</span>;
      default:
        return <span style={{ backgroundColor: 'rgba(212, 175, 55, 0.15)', color: '#D4AF37', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>PENDING</span>;
    }
  };

  return (
    <div style={{ backgroundColor: '#0B0D17', minHeight: '100vh', color: '#F5F5F7', padding: '4rem 2rem' }}>
      <main style={{ maxWidth: '1000px', margin: '0 auto' }}>

        {/* Profile Card */}
        <section aria-label="User Account Summary" style={{
          backgroundColor: '#0E111E',
          border: '1px solid rgba(212, 175, 55, 0.15)',
          borderRadius: '4px',
          padding: '2.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '4rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{
              backgroundColor: 'rgba(212, 175, 55, 0.1)',
              border: '1px solid #D4AF37',
              borderRadius: '50%',
              padding: '1.2rem',
              color: '#D4AF37'
            }}>
              <User size={36} />
            </div>
            <div>
              <h1 style={{ margin: '0 0 0.4rem 0', fontFamily: "'Times New Roman', serif", fontSize: '1.8rem', color: '#F5F5F7' }}>
                {user?.username}'s Boudoir
              </h1>
              <p style={{ margin: 0, color: '#A0A5B5', fontSize: '0.95rem' }}>{user?.email}</p>
            </div>
          </div>
          <div>
            <button
              onClick={handleLogout}
              style={{
                backgroundColor: 'transparent',
                border: '1px solid rgba(255, 107, 107, 0.4)',
                color: '#FF6B6B',
                padding: '0.6rem 1.5rem',
                borderRadius: '2px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '0.85rem'
              }}
            >
              Sign Out
            </button>
          </div>
        </section>

        {/* Order History */}
        <section aria-label="Your Luxury Order History">
          <h2 style={{ fontFamily: "'Times New Roman', serif", fontSize: '1.8rem', color: '#D4AF37', marginBottom: '2rem' }}>
            Reservation History
          </h2>

          {orders.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '5rem 2rem',
              backgroundColor: '#0E111E',
              border: '1px dashed rgba(255, 255, 255, 0.1)',
              borderRadius: '4px'
            }}>
              <Package size={45} style={{ color: '#D4AF37', margin: '0 auto 1.5rem auto', opacity: 0.5 }} />
              <p style={{ color: '#A0A5B5', fontSize: '1.05rem', margin: '0 0 1.5rem 0' }}>You haven't reserved any bottles yet.</p>
              <Link to="/" style={{
                backgroundColor: '#D4AF37',
                color: '#0B0D17',
                padding: '0.8rem 2rem',
                textDecoration: 'none',
                fontWeight: 'bold',
                letterSpacing: '0.05em'
              }}>Browse Masterpieces</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {orders.map(order => (
                <div key={order.id} style={{
                  backgroundColor: '#0E111E',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  borderRadius: '4px',
                  padding: '2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.5rem'
                }}>
                  {/* Order Meta Info */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                    paddingBottom: '1.2rem',
                    flexWrap: 'wrap',
                    gap: '1rem'
                  }}>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#A0A5B5', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.3rem' }}>Reservation Code</span>
                      <strong style={{ fontSize: '1.2rem', color: '#F5F5F7' }}>#{order.id}</strong>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#A0A5B5', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.3rem' }}>Date Placed</span>
                      <span style={{ fontSize: '0.95rem' }}><Calendar size={14} style={{ display: 'inline', marginRight: '0.3rem', verticalAlign: 'middle' }} /> {new Date(order.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                    </div>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#A0A5B5', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.3rem' }}>Method</span>
                      <span style={{ fontSize: '0.95rem', textTransform: 'uppercase', fontWeight: 'bold' }}>{order.payment_method}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <div>
                        <span style={{ fontSize: '0.8rem', color: '#A0A5B5', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.3rem' }}>Payment</span>
                        {getPaymentStatusBadge(order.payment_status)}
                      </div>
                      <div>
                        <span style={{ fontSize: '0.8rem', color: '#A0A5B5', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.3rem' }}>Shipment</span>
                        {getOrderStatusBadge(order.order_status)}
                      </div>
                    </div>
                  </div>

                  {/* Order Items & Details */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1.3fr 0.7fr', gap: '3rem' }}>
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#A0A5B5', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '1rem' }}>Reserved Items</span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                        {order.items?.map((item, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.95rem' }}>
                            <span>Perfume ID {item.product_id} <span style={{ color: '#A0A5B5' }}>x {item.quantity}</span></span>
                            <span style={{ fontWeight: '500' }}>Rs. {(item.unit_price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Delivery & Logistics */}
                    <div>
                      <span style={{ fontSize: '0.8rem', color: '#A0A5B5', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '1rem' }}>Courier Logistics</span>
                      {order.postex_tracking_number ? (
                        <div style={{ backgroundColor: '#16192B', padding: '1rem', borderRadius: '4px', borderLeft: '3px solid #D4AF37' }}>
                          <span style={{ fontSize: '0.75rem', color: '#A0A5B5', textTransform: 'uppercase', display: 'block', marginBottom: '0.2rem' }}>PostEx Dispatch Code</span>
                          <strong style={{ color: '#D4AF37', display: 'block', marginBottom: '0.4rem', fontFamily: 'monospace', fontSize: '1rem' }}>{order.postex_tracking_number}</strong>
                          <a
                            href={`https://postex.pk/track?cn=${order.postex_tracking_number}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#D4AF37', fontSize: '0.8rem', fontWeight: 'bold', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}
                          >
                            Track Shipment <ExternalLink size={12} />
                          </a>
                        </div>
                      ) : (
                        <div style={{ backgroundColor: '#16192B', padding: '1rem', borderRadius: '4px', borderLeft: '3px solid rgba(255, 255, 255, 0.1)', color: '#888', fontSize: '0.85rem' }}>
                          Logistics booking is initiated automatically once payment validates.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Order Total */}
                  <div style={{
                    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                    paddingTop: '1.2rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <span style={{ color: '#A0A5B5', fontSize: '0.9rem' }}>Delivery Address: <em>{order.shipping_address}, {order.city}</em></span>
                    <div>
                      <span style={{ fontSize: '0.9rem', color: '#A0A5B5', marginRight: '0.8rem' }}>Grand Total:</span>
                      <strong style={{ color: '#D4AF37', fontSize: '1.3rem' }}>Rs. {order.total_amount.toLocaleString()}</strong>
                    </div>
                  </div>

                  {/* Payment Redirection helper if pending PayFast */}
                  {order.payment_status === 'pending' && order.payment_method === 'payfast' && order.payment_url && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                      <a href={order.payment_url} style={{
                        backgroundColor: '#00BFFF',
                        color: '#0B0D17',
                        padding: '0.5rem 1.2rem',
                        textDecoration: 'none',
                        fontWeight: 'bold',
                        fontSize: '0.8rem',
                        borderRadius: '2px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem'
                      }}>
                        Complete Secure Online Payment <ArrowRight size={14} />
                      </a>
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
