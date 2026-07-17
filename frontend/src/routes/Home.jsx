import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../AppContext';
import { ArrowRight, Compass, ShieldCheck, Sun, Moon, Sparkles, Plus, Trash2 } from 'lucide-react';

export default function Home() {
  const { products, comparisonList, toggleComparison, recentlyViewed } = useApp();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Helpers for display badges
  const getOccasionColor = (occ) => {
    switch (occ) {
      case 'wedding': return '#FFD700'; // Gold
      case 'evening': return '#9370DB'; // Purple
      case 'office': return '#4682B4'; // Blue
      default: return '#3CB371'; // Green
    }
  };

  const getSeasonColor = (szn) => {
    switch (szn) {
      case 'summer': return '#FF8C00';
      case 'winter': return '#00BFFF';
      case 'spring': return '#FF69B4';
      case 'autumn': return '#CD853F';
      default: return '#D4AF37';
    }
  };

  return (
    <div style={{ backgroundColor: '#0B0D17', minHeight: '100vh', color: '#F5F5F7' }}>
      {/* Hero Section */}
      <section style={{
        position: 'relative',
        padding: '6rem 2rem',
        textAlign: 'center',
        background: 'radial-gradient(circle, rgba(28,30,45,1) 0%, rgba(11,13,23,1) 100%)',
        borderBottom: '1px solid rgba(212, 175, 55, 0.1)'
      }} aria-label="Veldet Luxury Intro">
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <span style={{
            color: '#D4AF37',
            textTransform: 'uppercase',
            letterSpacing: '0.3em',
            fontSize: '0.85rem',
            fontWeight: '600',
            display: 'block',
            marginBottom: '1rem'
          }}>Luxury Fragrance House</span>
          <h1 style={{
            fontFamily: "'Times New Roman', serif",
            fontSize: '3rem',
            fontWeight: 'bold',
            lineHeight: '1.2',
            color: '#F5F5F7',
            marginBottom: '1.5rem',
            letterSpacing: '0.05em'
          }}>Crafted for the Discerning</h1>
          <p style={{
            fontSize: '1.1rem',
            color: '#A0A5B5',
            lineHeight: '1.8',
            marginBottom: '2.5rem'
          }}>
            Explore our artisanal, long-lasting fragrances meticulously formulated for the Pakistani climate with world-class sillage and longevity.
          </p>
          <a href="#collection-grid" style={{
            backgroundColor: '#D4AF37',
            color: '#0B0D17',
            padding: '1rem 2.5rem',
            fontSize: '0.95rem',
            fontWeight: 'bold',
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            textDecoration: 'none',
            borderRadius: '2px',
            boxShadow: '0 4px 15px rgba(212, 175, 55, 0.25)',
            display: 'inline-block'
          }} aria-label="Browse the fragrance collection">
            Explore Collection
          </a>
        </div>
      </section>

      {/* Main Container */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '4rem 2rem' }}>

        {/* Collection Section */}
        <section id="collection-grid" style={{ marginBottom: '6rem' }} aria-label="Our Perfumes Grid">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
            <div>
              <h2 style={{ fontFamily: "'Times New Roman', serif", fontSize: '2rem', color: '#D4AF37', margin: '0 0 0.5rem 0' }}>The Prestige Collection</h2>
              <p style={{ color: '#A0A5B5', margin: 0 }}>Select an artisanal creation to view sillage profiles, longevity ratings, and photorealistic reviews.</p>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', color: '#D4AF37', fontSize: '0.9rem', alignItems: 'center' }}>
              <ShieldCheck size={18} />
              <span style={{ fontWeight: '500' }}>100% Original Subcontinent Blends</span>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '2.5rem'
          }}>
            {products.map(product => (
              <article key={product.id} style={{
                backgroundColor: '#111422',
                border: '1px solid rgba(255,255,255,0.05)',
                borderRadius: '4px',
                overflow: 'hidden',
                transition: 'transform 0.2s, border-color 0.2s',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative'
              }} className="product-card">

                {/* Authenticity Guarantee Badge */}
                {product.authenticity_guarantee && (
                  <span style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    backgroundColor: 'rgba(212, 175, 55, 0.9)',
                    color: '#0B0D17',
                    padding: '3px 8px',
                    borderRadius: '2px',
                    fontSize: '0.65rem',
                    fontWeight: 'bold',
                    letterSpacing: '0.05em',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.2rem',
                    zIndex: 10
                  }}>
                    <ShieldCheck size={12} /> AUTHENTIC
                  </span>
                )}

                {/* Product Image placeholder or elegant icon */}
                <div style={{
                  padding: '3rem 2rem',
                  background: 'linear-gradient(135deg, #1C1E2D 0%, #111422 100%)',
                  textAlign: 'center',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: '200px'
                }}>
                  <div style={{ position: 'relative' }}>
                    <Compass size={80} style={{ color: '#D4AF37', opacity: 0.8 }} />
                    <span style={{
                      position: 'absolute',
                      bottom: '-10px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      fontSize: '0.8rem',
                      color: '#A0A5B5',
                      fontWeight: 'bold',
                      letterSpacing: '0.1em'
                    }}>EAU DE PARFUM</span>
                  </div>
                </div>

                {/* Product Details */}
                <div style={{ padding: '1.5rem', flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h3 style={{ margin: '0 0 0.5rem 0', fontFamily: "'Times New Roman', serif", fontSize: '1.4rem' }}>
                      <Link to={`/product/${product.slug}`} style={{ color: '#F5F5F7', textDecoration: 'none' }} aria-label={`View details of ${product.name}`}>
                        {product.name}
                      </Link>
                    </h3>

                    {/* Price and Stock */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <span style={{ color: '#D4AF37', fontWeight: 'bold', fontSize: '1.15rem' }}>Rs. {product.price.toLocaleString()}</span>
                      <span style={{
                        fontSize: '0.75rem',
                        color: product.stock > 0 ? '#51CF66' : '#FF6B6B',
                        backgroundColor: product.stock > 0 ? 'rgba(81, 207, 102, 0.1)' : 'rgba(255, 107, 107, 0.1)',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        fontWeight: '600'
                      }}>
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of Stock'}
                      </span>
                    </div>

                    {/* Meta info tags */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.2rem' }}>
                      <span style={{
                        fontSize: '0.7rem',
                        padding: '3px 8px',
                        backgroundColor: getOccasionColor(product.occasion) + '15',
                        color: getOccasionColor(product.occasion),
                        border: `1px solid ${getOccasionColor(product.occasion)}30`,
                        textTransform: 'uppercase',
                        fontWeight: '600',
                        borderRadius: '2px'
                      }}>{product.occasion}</span>
                      <span style={{
                        fontSize: '0.7rem',
                        padding: '3px 8px',
                        backgroundColor: getSeasonColor(product.season) + '15',
                        color: getSeasonColor(product.season),
                        border: `1px solid ${getSeasonColor(product.season)}30`,
                        textTransform: 'uppercase',
                        fontWeight: '600',
                        borderRadius: '2px'
                      }}>{product.season}</span>
                      <span style={{
                        fontSize: '0.7rem',
                        padding: '3px 8px',
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        color: '#A0A5B5',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '2px'
                      }}>{product.longevity}</span>
                    </div>
                  </div>

                  {/* Card actions */}
                  <div style={{ display: 'flex', gap: '0.8rem', marginTop: '1rem' }}>
                    <Link to={`/product/${product.slug}`} style={{
                      flexGrow: 1,
                      backgroundColor: 'transparent',
                      border: '1px solid #D4AF37',
                      color: '#D4AF37',
                      padding: '0.6rem 1rem',
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      textAlign: 'center',
                      textDecoration: 'none',
                      borderRadius: '2px',
                      cursor: 'pointer'
                    }} aria-label={`View fragrance details of ${product.name}`}>
                      View Scent
                    </Link>

                    <button
                      onClick={() => toggleComparison(product)}
                      style={{
                        backgroundColor: comparisonList.find(p => p.id === product.id) ? '#D4AF37' : '#1C1E2D',
                        border: '1px solid rgba(212, 175, 55, 0.3)',
                        color: comparisonList.find(p => p.id === product.id) ? '#0B0D17' : '#F5F5F7',
                        padding: '0.6rem',
                        borderRadius: '2px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                      aria-label={`Compare ${product.name}`}
                      title="Add to comparison tray"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Comparison Section */}
        <section id="comparison-section" style={{
          backgroundColor: '#0E111E',
          border: '1px solid rgba(212, 175, 55, 0.15)',
          borderRadius: '4px',
          padding: '2.5rem',
          marginBottom: '6rem'
        }} aria-label="Perfume Comparison Tray">
          <div style={{ marginBottom: '2rem' }}>
            <h2 style={{ fontFamily: "'Times New Roman', serif", fontSize: '1.8rem', color: '#D4AF37', margin: '0 0 0.5rem 0' }}>Fragrance Comparison Tray</h2>
            <p style={{ color: '#A0A5B5', margin: 0 }}>Add up to 3 luxury perfumes to compare notes, longevity, sillage, and pricing side-by-side.</p>
          </div>

          {comparisonList.length === 0 ? (
            <div style={{
              textAlign: 'center',
              padding: '4rem 2rem',
              border: '1px dashed rgba(255, 255, 255, 0.1)',
              borderRadius: '4px',
              color: '#A0A5B5'
            }}>
              <Sparkles size={40} style={{ color: '#D4AF37', margin: '0 auto 1rem auto', opacity: 0.6 }} />
              <p style={{ margin: 0, fontSize: '0.95rem' }}>Your comparison tray is currently empty.</p>
              <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.85rem' }}>Click the <span style={{ color: '#D4AF37' }}>+</span> button on any perfume above to compare.</p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: `150px repeat(${comparisonList.length}, 1fr)`,
              gap: '1.5rem',
              overflowX: 'auto'
            }}>
              {/* Labels Column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', fontWeight: 'bold', color: '#D4AF37', fontSize: '0.85rem', textTransform: 'uppercase', justifyContent: 'space-between', padding: '10rem 0 1rem 0' }}>
                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>Price</div>
                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>Longevity</div>
                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>Sillage</div>
                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>Top Notes</div>
                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>Heart Notes</div>
                <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem' }}>Base Notes</div>
                <div>Action</div>
              </div>

              {/* Product Columns */}
              {comparisonList.map(product => (
                <div key={product.id} style={{
                  backgroundColor: '#121524',
                  border: '1px solid rgba(212,175,55,0.1)',
                  borderRadius: '4px',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.5rem',
                  justifyContent: 'space-between'
                }}>
                  {/* Header info */}
                  <div style={{ textAlign: 'center' }}>
                    <Compass size={45} style={{ color: '#D4AF37', margin: '0 auto 1rem auto' }} />
                    <h3 style={{ margin: '0 0 0.5rem 0', fontFamily: "'Times New Roman', serif", fontSize: '1.2rem', color: '#F5F5F7' }}>{product.name}</h3>
                    <span style={{ fontSize: '0.7rem', color: '#A0A5B5', textTransform: 'uppercase' }}>{product.season} • {product.occasion}</span>
                  </div>

                  {/* Attributes matching label column */}
                  <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', textAlign: 'center', color: '#D4AF37', fontWeight: 'bold' }}>
                    Rs. {product.price.toLocaleString()}
                  </div>
                  <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', textAlign: 'center' }}>
                    {product.longevity}
                  </div>
                  <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', textAlign: 'center' }}>
                    {product.sillage}
                  </div>
                  <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', textAlign: 'center', fontSize: '0.8rem', color: '#A0A5B5' }}>
                    {product.top_notes?.join(', ')}
                  </div>
                  <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', textAlign: 'center', fontSize: '0.8rem', color: '#A0A5B5' }}>
                    {product.heart_notes?.join(', ')}
                  </div>
                  <div style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '0.5rem', textAlign: 'center', fontSize: '0.8rem', color: '#A0A5B5' }}>
                    {product.base_notes?.join(', ')}
                  </div>

                  {/* Remove Button */}
                  <div style={{ textAlign: 'center' }}>
                    <button
                      onClick={() => toggleComparison(product)}
                      style={{
                        backgroundColor: 'rgba(255, 107, 107, 0.1)',
                        border: '1px solid rgba(255, 107, 107, 0.3)',
                        color: '#FF6B6B',
                        padding: '0.5rem 1rem',
                        borderRadius: '2px',
                        cursor: 'pointer',
                        fontSize: '0.8rem',
                        fontWeight: 'bold',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem'
                      }}
                      aria-label={`Remove ${product.name} from comparison`}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recently Viewed Section */}
        {recentlyViewed.length > 0 && (
          <section style={{ marginBottom: '4rem' }} aria-label="Recently Viewed Products">
            <h2 style={{ fontFamily: "'Times New Roman', serif", fontSize: '1.6rem', color: '#D4AF37', marginBottom: '2rem' }}>Recently Viewed</h2>
            <div style={{
              display: 'flex',
              gap: '2rem',
              overflowX: 'auto',
              paddingBottom: '1rem'
            }}>
              {recentlyViewed.map(product => (
                <div key={product.id} style={{
                  minWidth: '220px',
                  backgroundColor: '#121524',
                  border: '1px solid rgba(255,255,255,0.03)',
                  padding: '1.2rem',
                  borderRadius: '4px',
                  textAlign: 'center'
                }}>
                  <Compass size={30} style={{ color: '#D4AF37', margin: '0 auto 0.8rem auto', opacity: 0.7 }} />
                  <h4 style={{ margin: '0 0 0.5rem 0', fontFamily: "'Times New Roman', serif", fontSize: '1.1rem' }}>
                    <Link to={`/product/${product.slug}`} style={{ color: '#F5F5F7', textDecoration: 'none' }}>
                      {product.name}
                    </Link>
                  </h4>
                  <span style={{ color: '#D4AF37', fontSize: '0.9rem', fontWeight: 'bold' }}>Rs. {product.price.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>
    </div>
  );
}
