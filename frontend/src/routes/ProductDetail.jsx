import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../AppContext';
import {
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Compass,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  Wine,
  Wind,
  Calendar,
  Layers,
  Award,
  Star
} from 'lucide-react';

export default function ProductDetail() {
  const { slug } = useParams();
  const { products, addToCart, addToRecentlyViewed } = useApp();
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('notes'); // 'notes', 'reviews'
  const [reviewCarouselIdx, setReviewCarouselIdx] = useState(0);

  const product = products.find(p => p.slug === slug);

  useEffect(() => {
    if (product) {
      addToRecentlyViewed(product);
      window.scrollTo(0, 0);

      // Dynamic SEO Title and Meta Description Update
      document.title = `${product.name} | Veldet Luxury Perfumes`;
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) {
        metaDesc.setAttribute('content', product.description);
      }

      // Dynamic JSON-LD Structured Data Schema Insertion
      const schemaId = 'veldet-product-jsonld';
      let scriptTag = document.getElementById(schemaId);
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = schemaId;
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }

      const ratingValue = product.photo_reviews && product.photo_reviews.length > 0
        ? (product.photo_reviews.reduce((sum, r) => sum + r.stars, 0) / product.photo_reviews.length).toFixed(1)
        : "5.0";

      const ratingCount = product.photo_reviews && product.photo_reviews.length > 0
        ? product.photo_reviews.length
        : 1;

      const productSchema = {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": product.name,
        "image": "https://veldet.pk/favicon.svg",
        "description": product.description,
        "brand": {
          "@type": "Brand",
          "name": "Veldet"
        },
        "offers": {
          "@type": "Offer",
          "url": window.location.href,
          "priceCurrency": "PKR",
          "price": product.price,
          "itemCondition": "https://schema.org/NewCondition",
          "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
        },
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": ratingValue,
          "reviewCount": ratingCount
        }
      };

      scriptTag.innerHTML = JSON.stringify(productSchema, null, 2);

      return () => {
        // Clean up schema on unmount
        const existingTag = document.getElementById(schemaId);
        if (existingTag) {
          existingTag.remove();
        }
      };
    }
  }, [product]);

  if (!product) {
    return (
      <div style={{
        backgroundColor: '#0B0D17',
        color: '#F5F5F7',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '2rem'
      }}>
        <h2 style={{ fontFamily: "'Times New Roman', serif", fontSize: '2rem', color: '#D4AF37', marginBottom: '1rem' }}>Fragrance Not Found</h2>
        <p style={{ marginBottom: '2rem', color: '#A0A5B5' }}>The perfume you are looking for does not exist in our catalog.</p>
        <Link to="/" style={{
          backgroundColor: '#D4AF37',
          color: '#0B0D17',
          padding: '0.8rem 2rem',
          textDecoration: 'none',
          fontWeight: 'bold',
          letterSpacing: '0.1em'
        }}>Return to Collection</Link>
      </div>
    );
  }

  // Find related products based on shared notes or category
  const relatedProducts = products
    .filter(p => p.id !== product.id && (p.season === product.season || p.occasion === product.occasion))
    .slice(0, 3);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    alert(`Added ${quantity} bottle(s) of ${product.name} to your cart.`);
  };

  const handleNextReview = () => {
    if (product.photo_reviews && product.photo_reviews.length > 0) {
      setReviewCarouselIdx((prev) => (prev + 1) % product.photo_reviews.length);
    }
  };

  const handlePrevReview = () => {
    if (product.photo_reviews && product.photo_reviews.length > 0) {
      setReviewCarouselIdx((prev) => (prev - 1 + product.photo_reviews.length) % product.photo_reviews.length);
    }
  };

  return (
    <div style={{ backgroundColor: '#0B0D17', minHeight: '100vh', color: '#F5F5F7', paddingBottom: '5rem' }}>
      {/* Navigation breadcrumb */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 2rem 1rem 2rem' }}>
        <Link to="/" style={{
          color: '#A0A5B5',
          textDecoration: 'none',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.9rem',
          letterSpacing: '0.05em'
        }} aria-label="Back to main collection">
          <ArrowLeft size={16} /> BACK TO COLLECTION
        </Link>
      </div>

      {/* Product Information Grid */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 2rem' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))',
          gap: '4rem',
          marginBottom: '5rem'
        }}>
          {/* Left Column: Visual Asset Display */}
          <section aria-label="Product Visual Representation">
            <div style={{
              background: 'linear-gradient(135deg, #1C1E2D 0%, #0E111E 100%)',
              border: '1px solid rgba(212, 175, 55, 0.15)',
              borderRadius: '4px',
              padding: '5rem 2rem',
              textAlign: 'center',
              position: 'relative'
            }}>
              <Compass size={140} style={{ color: '#D4AF37', margin: '0 auto', opacity: 0.9 }} />
              <div style={{ marginTop: '2rem' }}>
                <span style={{
                  color: '#D4AF37',
                  border: '1px solid #D4AF37',
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '0.75rem',
                  fontWeight: 'bold',
                  letterSpacing: '0.15em'
                }}>EAU DE PARFUM</span>
              </div>

              {/* Premium Authenticity guarantee badge */}
              <div style={{
                position: 'absolute',
                bottom: '20px',
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: 'rgba(11, 13, 23, 0.85)',
                border: '1px solid #D4AF37',
                padding: '0.6rem 1.2rem',
                borderRadius: '20px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                width: 'max-content'
              }}>
                <ShieldCheck style={{ color: '#D4AF37' }} size={18} />
                <span style={{ fontSize: '0.8rem', color: '#F5F5F7', fontWeight: 'bold', letterSpacing: '0.05em' }}>
                  100% AUTHENTICITY GUARANTEE
                </span>
              </div>
            </div>
          </section>

          {/* Right Column: Premium Details & Purchasing Controls */}
          <section aria-label="Product Specifications">
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
              <div>
                <h1 style={{
                  fontFamily: "'Times New Roman', serif",
                  fontSize: '2.8rem',
                  color: '#F5F5F7',
                  margin: '0 0 1rem 0',
                  letterSpacing: '0.05em'
                }}>{product.name}</h1>

                {/* Subtitle / Brand info */}
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1.5rem' }}>
                  <span style={{ color: '#D4AF37', fontWeight: '600', fontSize: '1.5rem' }}>Rs. {product.price.toLocaleString()}</span>
                  <span style={{ color: '#A0A5B5', fontSize: '0.9rem' }}>| 100ml / 3.4 fl.oz</span>
                </div>

                <p style={{
                  color: '#A0A5B5',
                  lineHeight: '1.8',
                  fontSize: '1.05rem',
                  marginBottom: '2rem'
                }}>{product.description}</p>

                {/* Tab buttons */}
                <div style={{
                  display: 'flex',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
                  marginBottom: '2rem',
                  gap: '2rem'
                }}>
                  <button
                    onClick={() => setActiveTab('notes')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: activeTab === 'notes' ? '#D4AF37' : '#A0A5B5',
                      borderBottom: activeTab === 'notes' ? '2px solid #D4AF37' : 'none',
                      padding: '0.8rem 0',
                      cursor: 'pointer',
                      fontSize: '0.95rem',
                      fontWeight: 'bold',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase'
                    }}
                  >
                    Olfactory Notes
                  </button>
                  <button
                    onClick={() => setActiveTab('reviews')}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: activeTab === 'reviews' ? '#D4AF37' : '#A0A5B5',
                      borderBottom: activeTab === 'reviews' ? '2px solid #D4AF37' : 'none',
                      padding: '0.8rem 0',
                      cursor: 'pointer',
                      fontSize: '0.95rem',
                      fontWeight: 'bold',
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase'
                    }}
                  >
                    Photo Reviews ({product.photo_reviews?.length || 0})
                  </button>
                </div>

                {/* Tab content 1: Fragrance Notes */}
                {activeTab === 'notes' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    {/* Notes Breakdown */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}>
                      {/* Top Notes */}
                      <div style={{
                        backgroundColor: '#111422',
                        padding: '1.2rem',
                        borderRadius: '4px',
                        borderLeft: '3px solid #FF8C00'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem', color: '#D4AF37' }}>
                          <Sun size={16} />
                          <span style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Top Notes</span>
                        </div>
                        <ul style={{ paddingLeft: '1rem', margin: 0, fontSize: '0.85rem', color: '#A0A5B5', lineHeight: '1.6' }}>
                          {product.top_notes?.map((n, i) => <li key={i}>{n}</li>)}
                        </ul>
                      </div>

                      {/* Heart Notes */}
                      <div style={{
                        backgroundColor: '#111422',
                        padding: '1.2rem',
                        borderRadius: '4px',
                        borderLeft: '3px solid #FF69B4'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem', color: '#D4AF37' }}>
                          <Sparkles size={16} />
                          <span style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Heart Notes</span>
                        </div>
                        <ul style={{ paddingLeft: '1rem', margin: 0, fontSize: '0.85rem', color: '#A0A5B5', lineHeight: '1.6' }}>
                          {product.heart_notes?.map((n, i) => <li key={i}>{n}</li>)}
                        </ul>
                      </div>

                      {/* Base Notes */}
                      <div style={{
                        backgroundColor: '#111422',
                        padding: '1.2rem',
                        borderRadius: '4px',
                        borderLeft: '3px solid #8B4513'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem', color: '#D4AF37' }}>
                          <Moon size={16} />
                          <span style={{ fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase' }}>Base Notes</span>
                        </div>
                        <ul style={{ paddingLeft: '1rem', margin: 0, fontSize: '0.85rem', color: '#A0A5B5', lineHeight: '1.6' }}>
                          {product.base_notes?.map((n, i) => <li key={i}>{n}</li>)}
                        </ul>
                      </div>
                    </div>

                    {/* Longevity & Sillage progress indicators */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#A0A5B5', marginBottom: '0.4rem' }}>
                          <span>Longevity (Climatic resilience)</span>
                          <span style={{ color: '#D4AF37', fontWeight: 'bold' }}>{product.longevity}</span>
                        </div>
                        <div style={{ height: '6px', backgroundColor: '#1C1E2D', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{
                            width: product.longevity.includes('12') ? '90%' : '75%',
                            height: '100%',
                            backgroundColor: '#D4AF37',
                            borderRadius: '3px'
                          }} />
                        </div>
                      </div>

                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#A0A5B5', marginBottom: '0.4rem' }}>
                          <span>Sillage (Fragrance Trail projection)</span>
                          <span style={{ color: '#D4AF37', fontWeight: 'bold' }}>{product.sillage}</span>
                        </div>
                        <div style={{ height: '6px', backgroundColor: '#1C1E2D', borderRadius: '3px', overflow: 'hidden' }}>
                          <div style={{
                            width: product.sillage === 'Strong' || product.sillage === 'Heavy' ? '85%' : '55%',
                            height: '100%',
                            backgroundColor: '#D4AF37',
                            borderRadius: '3px'
                          }} />
                        </div>
                      </div>
                    </div>

                    {/* Occasion & Season custom badges */}
                    <div style={{ display: 'flex', gap: '1.5rem', marginTop: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#A0A5B5' }}>
                        <Wine size={16} style={{ color: '#D4AF37' }} />
                        <span>Occasion: <strong style={{ color: '#F5F5F7', textTransform: 'capitalize' }}>{product.occasion}</strong></span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: '#A0A5B5' }}>
                        <Wind size={16} style={{ color: '#D4AF37' }} />
                        <span>Season: <strong style={{ color: '#F5F5F7', textTransform: 'capitalize' }}>{product.season}</strong></span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab content 2: Photo Reviews carousel */}
                {activeTab === 'reviews' && (
                  <div>
                    {!product.photo_reviews || product.photo_reviews.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '2rem', color: '#A0A5B5', border: '1px dashed rgba(255,255,255,0.05)' }}>
                        No reviews yet. Be the first to share your experience with {product.name}!
                      </div>
                    ) : (
                      <div style={{
                        backgroundColor: '#111422',
                        borderRadius: '4px',
                        padding: '1.5rem',
                        border: '1px solid rgba(255, 255, 255, 0.03)',
                        position: 'relative'
                      }}>
                        {/* Carousel review items */}
                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                          {/* Photo display */}
                          <div style={{
                            width: '100px',
                            height: '100px',
                            backgroundColor: '#1C1E2D',
                            border: '1px solid #D4AF37',
                            borderRadius: '4px',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            flexShrink: 0
                          }}>
                            <Compass size={35} style={{ color: '#D4AF37', opacity: 0.5 }} />
                          </div>

                          {/* Review Details */}
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                              <span style={{ fontWeight: 'bold' }}>{product.photo_reviews[reviewCarouselIdx].reviewer_name}</span>
                              <div style={{ display: 'flex', color: '#D4AF37' }}>
                                {[...Array(product.photo_reviews[reviewCarouselIdx].stars)].map((_, i) => <Star key={i} size={12} fill="#D4AF37" />)}
                              </div>
                            </div>
                            <p style={{ margin: 0, color: '#A0A5B5', fontSize: '0.9rem', italic: 'true', lineHeight: '1.5' }}>
                              "{product.photo_reviews[reviewCarouselIdx].comment}"
                            </p>
                          </div>
                        </div>

                        {/* Carousel controls */}
                        {product.photo_reviews.length > 1 && (
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                            <button
                              onClick={handlePrevReview}
                              style={{ background: 'none', border: '1px solid rgba(255,255,255,0.1)', color: '#F5F5F7', cursor: 'pointer', padding: '4px 8px' }}
                              aria-label="Previous customer review"
                            >
                              <ChevronLeft size={16} />
                            </button>
                            <span style={{ fontSize: '0.8rem', color: '#A0A5B5' }}>{reviewCarouselIdx + 1} of {product.photo_reviews.length}</span>
                            <button
                              onClick={handleNextReview}
                              style={{ background: 'none', border: '1px solid rgba(255,255,255,0.1)', color: '#F5F5F7', cursor: 'pointer', padding: '4px 8px' }}
                              aria-label="Next customer review"
                            >
                              <ChevronRight size={16} />
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Purchase form */}
              <div style={{
                marginTop: '3rem',
                paddingTop: '2rem',
                borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                display: 'flex',
                alignItems: 'center',
                gap: '2rem'
              }}>
                {/* Quantity adjuster */}
                <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '2px' }}>
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    style={{ backgroundColor: 'transparent', border: 'none', color: '#F5F5F7', padding: '0.6rem 1.2rem', cursor: 'pointer', fontSize: '1.1rem' }}
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span style={{ padding: '0 1rem', fontWeight: 'bold' }}>{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    style={{ backgroundColor: 'transparent', border: 'none', color: '#F5F5F7', padding: '0.6rem 1.2rem', cursor: 'pointer', fontSize: '1.1rem' }}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart button */}
                <button
                  onClick={handleAddToCart}
                  disabled={product.stock <= 0}
                  style={{
                    backgroundColor: product.stock > 0 ? '#D4AF37' : '#2C2E3D',
                    color: product.stock > 0 ? '#0B0D17' : '#A0A5B5',
                    border: 'none',
                    padding: '1rem 3rem',
                    flexGrow: 1,
                    fontWeight: 'bold',
                    letterSpacing: '0.15em',
                    textTransform: 'uppercase',
                    cursor: product.stock > 0 ? 'pointer' : 'not-allowed',
                    borderRadius: '2px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.8rem'
                  }}
                  aria-label={`Add ${product.name} to bag`}
                >
                  <ShoppingBag size={18} />
                  {product.stock > 0 ? 'Reserve Bottle' : 'Out of Stock'}
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Related Products Carousel */}
        {relatedProducts.length > 0 && (
          <section style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '4rem' }} aria-label="Related Products Collection">
            <h2 style={{ fontFamily: "'Times New Roman', serif", fontSize: '1.8rem', color: '#D4AF37', marginBottom: '2.5rem', textAlign: 'center' }}>
              Olfactory Siblings
            </h2>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '2rem'
            }}>
              {relatedProducts.map(p => (
                <div key={p.id} style={{
                  backgroundColor: '#0E111E',
                  border: '1px solid rgba(255,255,255,0.03)',
                  padding: '2rem 1.5rem',
                  borderRadius: '4px',
                  textAlign: 'center'
                }}>
                  <Compass size={40} style={{ color: '#D4AF37', margin: '0 auto 1.2rem auto', opacity: 0.7 }} />
                  <h3 style={{ fontFamily: "'Times New Roman', serif", fontSize: '1.2rem', margin: '0 0 0.5rem 0' }}>{p.name}</h3>
                  <p style={{ color: '#A0A5B5', fontSize: '0.85rem', marginBottom: '1.2rem' }}>Resilient {p.season} {p.sillage} blend</p>
                  <Link to={`/product/${p.slug}`} style={{
                    color: '#D4AF37',
                    textDecoration: 'none',
                    fontWeight: 'bold',
                    fontSize: '0.85rem',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase'
                  }}>
                    Explore Note
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
