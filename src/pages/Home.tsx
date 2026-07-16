import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Star, Award, Heart, GitCompare, ArrowRight, Sparkles } from "lucide-react";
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

  // Home Page Active Category Pill State
  const [activeCategoryPill, setActiveCategoryPill] = useState("ALL FRAGRANCES");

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

  // Filter products locally on Homepage based on selected pill button
  const getFilteredPillProducts = () => {
    if (activeCategoryPill === "ALL FRAGRANCES") return products;
    if (activeCategoryPill === "MEN") return products.filter(p => p.gender === "Men" || p.gender === "Unisex");
    if (activeCategoryPill === "WOMEN") return products.filter(p => p.gender === "Women" || p.gender === "Unisex");
    if (activeCategoryPill === "UNISEX") return products.filter(p => p.gender === "Unisex");
    if (activeCategoryPill === "LUXURY") return products.filter(p => p.family === "Luxury" || p.family === "Oud");
    if (activeCategoryPill === "ARABIC") return products.filter(p => p.family === "Oud" || p.family === "Arabic" || p.family === "Oriental");
    return products;
  };

  const currentDisplayProducts = getFilteredPillProducts();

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
    <div className="space-y-20 font-sans text-white bg-luxury-bg">
      <SEO
        title="Ultra-Premium Fine Fragrances & Extraits"
        description="Experience the House of Veldet: majestic Cambodian Oud and high-concentration extraits de parfum. Complimentary express delivery across Pakistan."
        jsonLd={orgSchema}
      />

      {/* 1. LUXURY HERO BANNER WITH RADIAL LIGHT VIGNETTE */}
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        {/* Glowing Radial Light Vignette behind typography */}
        <div className="absolute inset-0 z-0 bg-[#09090B] flex items-center justify-center">
          <div className="luxury-radial-vignette absolute inset-0 w-full h-full"></div>
        </div>

        <div className="relative text-center max-w-4xl px-4 text-white z-10 flex flex-col items-center">
          {/* Tag text */}
          <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold mb-5 px-3.5 py-1.5 bg-[#1F1F23]/40 border border-[#2D2D33] rounded-full">
            ✦ HIGH-FIDELITY PERFUME HOUSE
          </span>

          {/* Headline - Exact layout and bold gold highlight */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-serif tracking-[0.05em] uppercase font-bold leading-[1.25] mb-6 max-w-4xl">
            Essences That Define <br />
            <span className="text-luxury-gold font-bold">Your Alt-Narrative</span>
          </h1>

          {/* Description */}
          <p className="text-xs sm:text-sm font-light tracking-wide text-luxury-text-muted mb-8 max-w-xl leading-relaxed">
            {settings.hero.subtitle}
          </p>

          {/* Pill category buttons group (ALL FRAGRANCES active gold) */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-3xl">
            {["ALL FRAGRANCES", "MEN", "WOMEN", "UNISEX", "LUXURY", "ARABIC"].map(pill => (
              <button
                key={pill}
                onClick={() => setActiveCategoryPill(pill)}
                className={`text-[10px] tracking-[0.15em] font-semibold uppercase px-5 py-2.5 rounded-full transition-all duration-300 border ${
                  activeCategoryPill === pill
                    ? "bg-luxury-gold text-black border-luxury-gold shadow-lg shadow-luxury-gold/10 scale-102"
                    : "bg-[#121214] text-luxury-text-muted border-luxury-border hover:border-luxury-gold hover:text-white"
                }`}
              >
                {pill}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Brand values banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-luxury-border">
        <div className="p-4 flex flex-col items-center">
          <Award className="text-luxury-gold mb-3" size={28} />
          <h4 className="text-sm uppercase tracking-wider font-semibold text-white">Extrait Concentration</h4>
          <p className="text-xs text-luxury-text-muted mt-1 max-w-xs">High oil concentration ranging from 20% to 35% for exceptional 12h+ sillage.</p>
        </div>
        <div className="p-4 pt-6 md:pt-4 flex flex-col items-center">
          <ShieldCheck className="text-luxury-gold mb-3" size={28} />
          <h4 className="text-sm uppercase tracking-wider font-semibold text-white">Authenticity Wax Sealed</h4>
          <p className="text-xs text-luxury-text-muted mt-1 max-w-xs">Every package is sealed with the signature Veldet wax emblem of validation.</p>
        </div>
        <div className="p-4 pt-6 md:pt-4 flex flex-col items-center">
          <Sparkles className="text-luxury-gold mb-3" size={28} />
          <h4 className="text-sm uppercase tracking-wider font-semibold text-white">Premium Packaging</h4>
          <p className="text-xs text-luxury-text-muted mt-1 max-w-xs">Presented in double-encased premium white linen boxes for an elevated opening ritual.</p>
        </div>
      </section>

      {/* 2. DYNAMIC SCENTS GRID */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center">
          <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold">Curated Formulary</span>
          <h2 className="text-3xl font-serif text-white mt-1">Exquisite Extraits</h2>
          <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {currentDisplayProducts.slice(0, 3).map(product => (
            <div key={product.id} className="group border border-luxury-border/60 bg-luxury-surface p-4 relative luxury-shadow luxury-shadow-hover transition-all flex flex-col justify-between rounded-lg">
              {/* Gold corners category tag */}
              <span className="absolute top-6 left-6 z-10 bg-luxury-gold/90 text-black text-[9px] uppercase tracking-widest font-extrabold px-2.5 py-1 rounded">
                {product.family === "Oud" ? "ARABIC" : product.gender === "Unisex" ? "UNISEX" : "LUXURY"}
              </span>

              {/* Heart toggle */}
              <button
                onClick={() => toggleWishlist(product)}
                className="absolute top-6 right-6 z-10 p-2 bg-black/60 backdrop-blur-md rounded-full text-white hover:text-red-500 transition-colors shadow-sm"
                aria-label="Add to wishlist"
              >
                <Heart size={18} fill={isInWishlist(product.id) ? "red" : "none"} className={isInWishlist(product.id) ? "text-red-500" : ""} />
              </button>

              <div onClick={() => navigate(`/product/${product.slug}`)} className="cursor-pointer space-y-4">
                <div className="h-80 overflow-hidden relative bg-black rounded-md">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="text-center space-y-1 px-2">
                  <p className="text-xs text-luxury-text-muted uppercase tracking-wider">{product.family} • {product.volume}</p>
                  <h3 className="text-base font-sans font-semibold text-white group-hover:text-luxury-gold transition-colors truncate">{product.name}</h3>
                  <div className="flex items-center justify-center gap-2">
                    {product.salePrice ? (
                      <>
                        <span className="text-sm font-sans font-bold text-luxury-gold">PKR {product.salePrice.toLocaleString()}</span>
                        <span className="text-xs font-sans line-through text-luxury-text-muted">PKR {product.price.toLocaleString()}</span>
                      </>
                    ) : (
                      <span className="text-sm font-sans font-bold text-white">PKR {product.price.toLocaleString()}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-luxury-border/30 flex gap-2">
                <button
                  onClick={() => addToCart(product, 1)}
                  disabled={!product.inStock}
                  className="flex-grow bg-luxury-gold hover:bg-luxury-gold-hover text-black py-2.5 text-[10px] uppercase tracking-widest font-bold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed rounded"
                >
                  {product.inStock ? "Add to Cart" : "Out of Stock"}
                </button>
                <button
                  onClick={() => addToCompare(product)}
                  className="px-3 border border-luxury-border text-white hover:bg-black transition-colors rounded"
                  title="Compare product"
                >
                  <GitCompare size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. FEATURED COLLECTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold">Maison Anthology</span>
          <h2 className="text-3xl font-serif text-white mt-1">Fine Scent Curations</h2>
          <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {collections.map(col => (
            <div
              key={col.id}
              onClick={() => navigate(`/collections/products?collection=${col.slug}`)}
              className="group relative h-[450px] overflow-hidden flex items-end p-6 border border-luxury-border cursor-pointer rounded-lg"
            >
              <div className="absolute inset-0">
                <img
                  src={col.imageUrl}
                  alt={col.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent"></div>
              </div>

              <div className="relative text-white space-y-2">
                <h3 className="text-lg font-serif font-semibold">{col.name}</h3>
                <p className="text-xs text-luxury-text-muted line-clamp-2 leading-relaxed">{col.description}</p>
                <span className="inline-flex items-center text-xs text-luxury-gold font-bold gap-1 uppercase tracking-wider pt-2 group-hover:underline">
                  Explore Scent <ArrowRight size={12} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. CLIENT REVIEWS */}
      <section className="bg-luxury-surface py-20 border-y border-luxury-border">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-8">
          <div className="text-center">
            <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold">Verified Experiences</span>
            <h2 className="text-3xl font-serif text-white mt-1">Scent Testimonials</h2>
            <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left mt-10">
            {reviews.map((rev, idx) => (
              <div key={idx} className="bg-black/50 border border-luxury-border p-6 flex flex-col justify-between rounded-lg">
                <div>
                  <div className="flex gap-1 mb-3">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} size={14} className="text-luxury-gold" fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-xs italic text-luxury-text-muted leading-relaxed">"{rev.comment}"</p>
                </div>
                <div className="mt-6 border-t border-luxury-border/50 pt-4 flex items-center justify-between">
                  <span className="text-xs font-semibold text-white">{rev.author}</span>
                  <span className="text-[10px] text-luxury-gold uppercase tracking-widest font-semibold">Verified Client</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}