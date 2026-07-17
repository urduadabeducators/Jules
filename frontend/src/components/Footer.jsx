import React from 'react';
import { Sparkles, Shield, Truck, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer style={{
      backgroundColor: '#0A0C16',
      borderTop: '1px solid rgba(212, 175, 55, 0.15)',
      padding: '4rem 2rem 2rem 2rem',
      color: '#A0A5B5',
      fontSize: '0.9rem'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
        gap: '3rem',
        marginBottom: '3rem'
      }}>
        {/* Brand Promise */}
        <div>
          <h3 style={{ color: '#D4AF37', fontFamily: "'Times New Roman', serif", fontSize: '1.4rem', marginBottom: '1rem', letterSpacing: '0.1em' }}>VELDET</h3>
          <p style={{ lineHeight: '1.6', marginBottom: '1.5rem' }}>
            A prestige Pakistani perfume house blending legendary French distillation secrets from Grasse with the opulent scent heritage of the subcontinent.
          </p>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <span style={{ color: '#D4AF37' }} aria-hidden="true"><Shield size={20} /></span>
            <span>100% Originality & Sillage Guaranteed</span>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h4 style={{ color: '#F5F5F7', fontSize: '1rem', marginBottom: '1.2rem', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Quick Links</h4>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <li><a href="/" style={{ color: '#A0A5B5', textDecoration: 'none' }}>Our Fragrances</a></li>
            <li><a href="/#comparison-section" style={{ color: '#A0A5B5', textDecoration: 'none' }}>Comparison Tray</a></li>
            <li><a href="/sitemap.xml" style={{ color: '#A0A5B5', textDecoration: 'none' }}>Sitemap</a></li>
            <li><a href="/robots.txt" style={{ color: '#A0A5B5', textDecoration: 'none' }}>Robots instructions</a></li>
          </ul>
        </div>

        {/* Contacts & Support */}
        <div>
          <h4 style={{ color: '#F5F5F7', fontSize: '1rem', marginBottom: '1.2rem', letterSpacing: '0.15em', textTransform: 'uppercase' }}>Customer Care</h4>
          <p style={{ lineHeight: '1.6' }}>
            Have questions about sillage, notes, or your custom order? Contact our fragrance concierges.
          </p>
          <p style={{ marginTop: '1rem', color: '#D4AF37', fontWeight: 'bold' }}>
            Phone: +92 (21) 111-VELDET<br />
            Email: concierge@veldet.pk
          </p>
        </div>
      </div>

      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        paddingTop: '2rem',
        textAlign: 'center',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem'
      }}>
        <p style={{ margin: 0 }}>&copy; {new Date().getFullYear()} Veldet Luxury Perfumes (Pvt) Ltd. All Rights Reserved.</p>
        <p style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          Crafted with <Heart size={14} style={{ color: '#FF6B6B' }} /> for Karachi, Lahore & Islamabad.
        </p>
      </div>
    </footer>
  );
}
