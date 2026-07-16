import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, ArrowRight, ShieldCheck, Star, Award, Heart, GitCompare } from "lucide-react";
import { api, Product, Collection, HomepageSettings, Review } from "../services/api";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/ComparisonContext";
import SEO from "../components/SEO";

export default function Home() {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCompare, isInCompare } = useCompare();

  const [settings, setSettings] = useState<HomepageSettings | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [fetchedSettings, fetchedProducts, fetchedCollections] = await Promise.all([
          api.getHomepageSettings(),
          api.getProducts(),
          api.getCollections()
        ]);
        setSettings(fetchedSettings);
        setProducts(fetchedProducts);
        setCollections(fetchedCollections);

        // Gather reviews across all products
        const allReviews = fetchedProducts.flatMap(p => p.reviews);
        setReviews(allReviews.slice(0, 3));
      } catch (e) {
        console.error("Error loading homepage data", e);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  if (loading || !settings) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center font-sans">
        <p className="text-sm text-luxury-text-muted animate-pulse">Entering the House of Veldet...</p>
      </div>
    );
  }

  // Map settings to products
  const bestSellers = products.filter(p => settings.bestSellers.includes(p.slug));
  const newArrivals = products.filter(p => settings.newArrivals.includes(p.slug));

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Store",
    "name": "Veldet Luxury Perfumes",
    "image": "https://images.unsplash.com/photo-1615655404745-a10c24ac2ac1?auto=format&fit=crop&w=800&q=80",
    "description": "Ultra-premium fine fragrance house specializing in high-concentration extraits and Cambodian Oud.",
    "telephone": "+92-300-1234567",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Veldet Fragrances Salon, Block 4, Clifton",
      "addressLocality": "Karachi",
      "addressCountry": "PK"
    }
  };

  return (
    <div className="space-y-20 font-sans">
      <SEO
        title="Ultra-Premium Fine Fragrances & Extraits"
        description="Experience the House of Veldet: majestic Cambodian Oud and high-concentration extraits de parfum. Complimentary express delivery across Pakistan."
        jsonLd={orgSchema}
      />
      {/* 1. LUXURY HERO BANNER */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={settings.hero.imageUrl}
            alt="Veldet Luxury Perfume"
            className="w-full h-full object-cover scale-105"
          />
          <div className="absolute inset-0 bg-black/40"></div>
        </div>

        <div className="relative text-center max-w-3xl px-4 text-white z-10 flex flex-col items-center">
          <span className="text-xs uppercase tracking-[0.3em] text-luxury-gold font-medium mb-3">House of Veldet</span>
          <h1 className="text-4xl sm:text-6xl font-serif tracking-wide leading-tight mb-6">
            {settings.hero.title}
          </h1>
          <p className="text-sm sm:text-base font-light tracking-wide text-gray-200 mb-8 max-w-xl">
            {settings.hero.subtitle}
          </p>
          <Link
            to={settings.hero.ctaLink}
            className="bg-luxury-gold hover:bg-luxury-gold-hover text-white px-8 py-4 text-xs uppercase tracking-[0.2em] font-semibold transition-colors flex items-center gap-2"
          >
            {settings.hero.ctaText}
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* Brand values banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-luxury-border">
        <div className="p-4 flex flex-col items-center">
          <Award className="text-luxury-gold mb-3" size={28} />
          <h4 className="text-sm uppercase tracking-wider font-semibold text-luxury-text">Extrait Concentration</h4>
          <p className="text-xs text-luxury-text-muted mt-1 max-w-xs">High oil concentration ranging from 20% to 35% for exceptional 12h+ sillage.</p>
        </div>
        <div className="p-4 pt-6 md:pt-4 flex flex-col items-center">
          <ShieldCheck className="text-luxury-gold mb-3" size={28} />
          <h4 className="text-sm uppercase tracking-wider font-semibold text-luxury-text">Authenticity Wax Sealed</h4>
          <p className="text-xs text-luxury-text-muted mt-1 max-w-xs">Every package is sealed with the signature Veldet wax emblem of validation.</p>
        </div>
        <div className="p-4 pt-6 md:pt-4 flex flex-col items-center">
          <Sparkles className="text-luxury-gold mb-3" size={28} />
          <h4 className="text-sm uppercase tracking-wider font-semibold text-luxury-text">Premium Packaging</h4>
          <p className="text-xs text-luxury-text-muted mt-1 max-w-xs">Presented in double-encased premium white linen boxes for an elevated opening ritual.</p>
        </div>
      </section>

      {/* 2. FEATURED COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-medium">Olfactory Curations</span>
          <h2 className="text-3xl sm:text-4xl font-serif text-luxury-text mt-1">Featured Collections</h2>
          <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {collections.map(col => (
            <Link
              to={`/collections/products?collection=${col.slug}`}
              key={col.id}
              className="group relative h-[450px] overflow-hidden flex items-end p-6 border border-luxury-border"
            >
              <div className="absolute inset-0">
                <img
                  src={col.imageUrl}
                  alt={col.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
              </div>

              <div className="relative text-white space-y-2">
                <h3 className="text-lg font-serif font-semibold">{col.name}</h3>
                <p className="text-xs text-gray-200 line-clamp-2 leading-relaxed">{col.description}</p>
                <span className="inline-flex items-center text-xs text-luxury-gold font-medium gap-1 uppercase tracking-wider pt-2 group-hover:underline">
                  Explore Scent <ArrowRight size={12} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. NEW ARRIVALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-medium">New Releases</span>
          <h2 className="text-3xl sm:text-4xl font-serif text-luxury-text mt-1">New Arrivals</h2>
          <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {newArrivals.map(product => (
            <div key={product.id} className="group border border-luxury-border/60 bg-white p-4 relative luxury-shadow luxury-shadow-hover transition-all flex flex-col justify-between">
              {/* Heart toggle */}
              <button
                onClick={() => toggleWishlist(product)}
                className="absolute top-6 right-6 z-10 p-2 bg-white/80 backdrop-blur-md rounded-full text-luxury-text hover:text-red-600 transition-colors shadow-sm"
                aria-label="Add to wishlist"
              >
                <Heart size={18} fill={isInWishlist(product.id) ? "red" : "none"} className={isInWishlist(product.id) ? "text-red-600" : ""} />
              </button>

              <div onClick={() => navigate(`/product/${product.slug}`)} className="cursor-pointer space-y-4">
                <div className="h-80 overflow-hidden relative bg-luxury-surface">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {product.salePrice && (
                    <span className="absolute bottom-4 left-4 bg-luxury-gold text-white text-[10px] uppercase tracking-widest px-2.5 py-1 font-semibold">
                      Sale
                    </span>
                  )}
                </div>
                <div className="text-center space-y-1 px-2">
                  <p className="text-xs text-luxury-text-muted uppercase tracking-wider">{product.family} • {product.volume}</p>
                  <h3 className="text-base font-sans font-semibold text-luxury-text group-hover:text-luxury-gold transition-colors truncate">{product.name}</h3>
                  <div className="flex items-center justify-center gap-2">
                    {product.salePrice ? (
                      <>
                        <span className="text-sm font-sans font-bold text-luxury-gold">PKR {product.salePrice.toLocaleString()}</span>
                        <span className="text-xs font-sans line-through text-luxury-text-muted">PKR {product.price.toLocaleString()}</span>
                      </>
                    ) : (
                      <span className="text-sm font-sans font-bold text-luxury-text">PKR {product.price.toLocaleString()}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-luxury-border/30 flex gap-2">
                <button
                  onClick={() => addToCart(product, 1)}
                  disabled={!product.inStock}
                  className="flex-grow bg-luxury-text hover:bg-luxury-gold text-white py-2.5 text-[10px] uppercase tracking-widest font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {product.inStock ? "Add to Cart" : "Out of Stock"}
                </button>
                <button
                  onClick={() => addToCompare(product)}
                  className="px-3 border border-luxury-border text-luxury-text hover:bg-luxury-surface transition-colors"
                  title="Compare product"
                >
                  <GitCompare size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. PROMOTIONAL BANNER */}
      <section className="relative h-[60vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={settings.promo.imageUrl}
            alt="Veldet Promo Series"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white z-10 w-full flex flex-col items-start">
          <span className="text-xs uppercase tracking-[0.3em] text-luxury-gold font-medium mb-3">Maison Special</span>
          <h2 className="text-3xl sm:text-5xl font-serif tracking-wide leading-tight mb-4 max-w-xl">
            {settings.promo.title}
          </h2>
          <p className="text-sm font-light tracking-wide text-gray-200 mb-8 max-w-md leading-relaxed">
            {settings.promo.description}
          </p>
          <Link
            to={settings.promo.ctaLink}
            className="bg-luxury-gold hover:bg-luxury-gold-hover text-white px-8 py-4 text-xs uppercase tracking-[0.2em] font-semibold transition-colors"
          >
            {settings.promo.ctaText}
          </Link>
        </div>
      </section>

      {/* 5. BEST SELLERS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-medium">Most Loved</span>
          <h2 className="text-3xl sm:text-4xl font-serif text-luxury-text mt-1">Best Sellers</h2>
          <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {bestSellers.map(product => (
            <div key={product.id} className="group border border-luxury-border/60 bg-white p-4 relative luxury-shadow luxury-shadow-hover transition-all flex flex-col justify-between">
              {/* Heart toggle */}
              <button
                onClick={() => toggleWishlist(product)}
                className="absolute top-6 right-6 z-10 p-2 bg-white/80 backdrop-blur-md rounded-full text-luxury-text hover:text-red-600 transition-colors shadow-sm"
                aria-label="Add to wishlist"
              >
                <Heart size={18} fill={isInWishlist(product.id) ? "red" : "none"} className={isInWishlist(product.id) ? "text-red-600" : ""} />
              </button>

              <div onClick={() => navigate(`/product/${product.slug}`)} className="cursor-pointer space-y-4">
                <div className="h-80 overflow-hidden relative bg-luxury-surface">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {product.salePrice && (
                    <span className="absolute bottom-4 left-4 bg-luxury-gold text-white text-[10px] uppercase tracking-widest px-2.5 py-1 font-semibold">
                      Sale
                    </span>
                  )}
                </div>
                <div className="text-center space-y-1 px-2">
                  <p className="text-xs text-luxury-text-muted uppercase tracking-wider">{product.family} • {product.volume}</p>
                  <h3 className="text-base font-sans font-semibold text-luxury-text group-hover:text-luxury-gold transition-colors truncate">{product.name}</h3>
                  <div className="flex items-center justify-center gap-2">
                    {product.salePrice ? (
                      <>
                        <span className="text-sm font-sans font-bold text-luxury-gold">PKR {product.salePrice.toLocaleString()}</span>
                        <span className="text-xs font-sans line-through text-luxury-text-muted">PKR {product.price.toLocaleString()}</span>
                      </>
                    ) : (
                      <span className="text-sm font-sans font-bold text-luxury-text">PKR {product.price.toLocaleString()}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-luxury-border/30 flex gap-2">
                <button
                  onClick={() => addToCart(product, 1)}
                  disabled={!product.inStock}
                  className="flex-grow bg-luxury-text hover:bg-luxury-gold text-white py-2.5 text-[10px] uppercase tracking-widest font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  {product.inStock ? "Add to Cart" : "Out of Stock"}
                </button>
                <button
                  onClick={() => addToCompare(product)}
                  className="px-3 border border-luxury-border text-luxury-text hover:bg-luxury-surface transition-colors"
                  title="Compare product"
                >
                  <GitCompare size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. CLIENT REVIEWS */}
      <section className="bg-luxury-surface py-20 border-y border-luxury-border">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-8">
          <div className="text-center">
            <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-medium">Verified Experiences</span>
            <h2 className="text-3xl font-serif text-luxury-text mt-1">Scent Testimonials</h2>
            <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left mt-10">
            {reviews.map((rev, idx) => (
              <div key={idx} className="bg-white border border-luxury-border p-6 flex flex-col justify-between">
                <div>
                  <div className="flex gap-1 mb-3">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} size={14} className="text-luxury-gold" fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-xs italic text-luxury-text-muted leading-relaxed">"{rev.comment}"</p>
                </div>
                <div className="mt-6 border-t border-luxury-border/50 pt-4 flex items-center justify-between">
                  <span className="text-xs font-semibold text-luxury-text">{rev.author}</span>
                  <span className="text-[10px] text-luxury-gold uppercase tracking-widest font-semibold">Verified Client</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. INSTAGRAM GALLERY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-medium">#VELDETLIVING</span>
          <h2 className="text-3xl sm:text-4xl font-serif text-luxury-text mt-1">The Digital Gallery</h2>
          <p className="text-xs text-luxury-text-muted mt-2 font-sans">Share your signature ritual with our community on Instagram.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {settings.instagramGallery.map((imgUrl, index) => (
            <div key={index} className="relative h-64 overflow-hidden border border-luxury-border/60 group cursor-pointer">
              <img
                src={imgUrl}
                alt={`Instagram highlight ${index}`}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <span className="text-white text-xs tracking-widest uppercase border border-white px-4 py-2 hover:bg-white hover:text-black transition-colors">
                  View Post
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}