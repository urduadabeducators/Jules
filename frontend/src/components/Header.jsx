import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../AppContext';
import { ShoppingBag, Sparkles, User, LogOut, ArrowLeftRight } from 'lucide-react';

export default function Header() {
  const { user, cart, comparisonList, logout } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header style={{
      backgroundColor: '#0E111E',
      borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      padding: '1rem 2rem'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        {/* Logo */}
        <Link to="/" style={{
          textDecoration: 'none',
          color: '#D4AF37',
          fontFamily: "'Times New Roman', serif",
          fontSize: '1.8rem',
          fontWeight: 'bold',
          letterSpacing: '0.15em'
        }} aria-label="Veldet Luxury Perfumes Home">
          VELDET
        </Link>

        {/* Navigation links */}
        <nav style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
          <Link to="/" style={{ color: '#F5F5F7', textDecoration: 'none', fontSize: '0.9rem', letterSpacing: '0.1em', fontWeight: '500' }} className="nav-link">
            COLLECTION
          </Link>
          <Link to="/#comparison-section" style={{ color: '#F5F5F7', textDecoration: 'none', fontSize: '0.9rem', letterSpacing: '0.1em', fontWeight: '500' }} className="nav-link">
            COMPARE
          </Link>
        </nav>

        {/* Action icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {/* Comparison trigger */}
          <Link to="/#comparison-section" style={{
            color: comparisonList.length > 0 ? '#D4AF37' : '#F5F5F7',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '0.3rem',
            position: 'relative'
          }} aria-label="View fragrance comparison">
            <ArrowLeftRight size={20} />
            {comparisonList.length > 0 && (
              <span style={{
                position: 'absolute',
                top: '-8px',
                right: '-10px',
                backgroundColor: '#D4AF37',
                color: '#0B0D17',
                borderRadius: '50%',
                padding: '1px 6px',
                fontSize: '0.7rem',
                fontWeight: 'bold'
              }}>{comparisonList.length}</span>
            )}
          </Link>

          {/* Cart Icon */}
          <Link to="/checkout" style={{
            color: '#F5F5F7',
            textDecoration: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            position: 'relative'
          }} aria-label="View cart and checkout">
            <ShoppingBag size={20} />
            {totalCartItems > 0 && (
              <span style={{
                position: 'absolute',
                top: '-8px',
                right: '-10px',
                backgroundColor: '#D4AF37',
                color: '#0B0D17',
                borderRadius: '50%',
                padding: '1px 6px',
                fontSize: '0.7rem',
                fontWeight: 'bold'
              }}>{totalCartItems}</span>
            )}
          </Link>

          {/* User profile / login */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Link to="/profile" style={{
                color: '#D4AF37',
                textDecoration: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontSize: '0.9rem'
              }} aria-label="View user profile">
                <User size={18} />
                <span style={{ display: 'none', sm: 'inline' }}>{user.username}</span>
              </Link>
              <button
                onClick={handleLogout}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#FF6B6B',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  padding: 0
                }}
                aria-label="Logout from account"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <Link to="/login" style={{
              color: '#F5F5F7',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.9rem'
            }} aria-label="Login or register">
              <User size={20} />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
