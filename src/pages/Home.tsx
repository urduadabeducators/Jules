import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Star, Award, Heart, GitCompare, ArrowRight, Sparkles, RefreshCw, ShoppingCart, Eye } from "lucide-react";
import { api, Product, Collection, HomepageSettings, Review } from "../services/api";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/ComparisonContext";
import SEO from "../components/SEO";

// Quiz interfaces
interface AnswerOption {
  text: string;
  value: string;
}

interface Question {
  id: number;
  title: string;
  subtitle: string;
  options: AnswerOption[];
}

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

  // Fragrance Finder Quiz State
  const [quizStep, setQuizStep] = useState(0); // 0: intro, 1: q1, 2: q2, 3: q3, 4: result
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [recommendedProduct, setRecommendedProduct] = useState<Product | null>(null);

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

  // Run matching logic when moving to final step
  useEffect(() => {
    if (quizStep === 4 && products.length > 0) {
      const matchScores: Record<string, number> = {
        "v-oud-imp": 0,
        "v-blanc-et": 0,
        "v-rouge-int": 0,
        "v-oud-mon": 0,
        "v-saf-elix": 0,
        "v-amb-roy": 0
      };

      // Q1: Atmosphere
      const atm = answers["Q1"];
      if (atm === "Day") {
        matchScores["v-blanc-et"] += 2;
        matchScores["v-amb-roy"] += 2;
      } else if (atm === "Night") {
        matchScores["v-oud-imp"] += 2;
        matchScores["v-rouge-int"] += 2;
        matchScores["v-oud-mon"] += 2;
        matchScores["v-saf-elix"] += 2;
      }

      // Q2: Core Element
      const element = answers["Q2"];
      if (element === "Wood") {
        matchScores["v-oud-imp"] += 4;
        matchScores["v-oud-mon"] += 4;
      } else if (element === "Spices") {
        matchScores["v-rouge-int"] += 4;
        matchScores["v-saf-elix"] += 4;
      } else if (element === "Florals") {
        matchScores["v-blanc-et"] += 4;
      } else if (element === "Citrus") {
        matchScores["v-amb-roy"] += 4;
      }

      // Q3: Statement
      const stmt = answers["Q3"];
      if (stmt === "Subtle Elegance") {
        matchScores["v-blanc-et"] += 3;
        matchScores["v-amb-roy"] += 3;
      } else if (stmt === "Bold Intimacy") {
        matchScores["v-rouge-int"] += 3;
        matchScores["v-saf-elix"] += 3;
        matchScores["v-amb-roy"] += 1;
      } else if (stmt === "Royal Presence") {
        matchScores["v-oud-imp"] += 3;
        matchScores["v-oud-mon"] += 3;
      }

      // Find product with max score
      let bestProductId = "v-oud-imp";
      let maxScore = -1;
      for (const [prodId, score] of Object.entries(matchScores)) {
        if (score > maxScore) {
          maxScore = score;
          bestProductId = prodId;
        }
      }

      const foundProduct = products.find(p => p.id === bestProductId) || products[0];
      setRecommendedProduct(foundProduct);
    }
  }, [quizStep, answers, products]);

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

  // --- Interactive Quiz Questions ---
  const QUIZ_QUESTIONS: Question[] = [
    {
      id: 1,
      title: "What atmosphere do you seek?",
      subtitle: "Set the backdrop of your olfactory narrative.",
      options: [
        { text: "Radiant Day (Solar, Refreshing)", value: "Day" },
        { text: "Enigmatic Night (Deep, Intimate)", value: "Night" }
      ]
    },
    {
      id: 2,
      title: "Choose your raw core element.",
      subtitle: "The core raw material that resonates with your spirit.",
      options: [
        { text: "Wood (Sandalwood, Enigmatic Agarwood)", value: "Wood" },
        { text: "Spices (Saffron, Seductive Cardamom)", value: "Spices" },
        { text: "Florals (Jasmine Sambac, Turkish Rose)", value: "Florals" },
        { text: "Citrus (Calabrian Bergamot, Lemon)", value: "Citrus" }
      ]
    },
    {
      id: 3,
      title: "What statement do you wish to make?",
      subtitle: "The projection of your presence.",
      options: [
        { text: "Subtle Elegance (Refined, Poised)", value: "Subtle Elegance" },
        { text: "Bold Intimacy (Magnetic, Charismatic)", value: "Bold Intimacy" },
        { text: "Royal Presence (Majestic, Commanding)", value: "Royal Presence" }
      ]
    }
  ];

  const handleSelectAnswer = (questionKey: string, val: string) => {
    const updatedAnswers = { ...answers, [questionKey]: val };
    setAnswers(updatedAnswers);
    setQuizStep(prev => prev + 1);
  };

  const handleResetQuiz = () => {
    setAnswers({});
    setRecommendedProduct(null);
    setQuizStep(0);
  };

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

      {/* --- PREMIUM FRAGRANCE FINDER INTERACTIVE QUIZ SECTION --- */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="border border-luxury-border bg-[#0E0E10] rounded-2xl p-8 sm:p-12 relative overflow-hidden luxury-shadow">
          {/* Subtle gold radial background */}
          <div className="absolute inset-0 luxury-radial-vignette opacity-75 z-0 pointer-events-none"></div>

          <div className="relative z-10">
            {/* Step 0: Quiz Intro */}
            {quizStep === 0 && (
              <div className="text-center space-y-6 max-w-xl mx-auto">
                <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold bg-black/40 border border-[#2D2D33] px-3.5 py-1.5 rounded-full inline-flex items-center gap-1.5">
                  <Sparkles size={11} className="text-luxury-gold" />
                  OLFACTORY DISCOVERY INTERACTIVE
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif text-white font-bold uppercase tracking-wide">
                  The Fragrance Finder Quiz
                </h2>
                <p className="text-xs sm:text-sm text-luxury-text-muted leading-relaxed font-light">
                  Answer 3 tailored sensory questions to discover your personalized high-concentration signature extrait from the House of Veldet. Align your essence to your narrative.
                </p>
                <div className="pt-2">
                  <button
                    onClick={() => setQuizStep(1)}
                    className="bg-luxury-gold hover:bg-[#F3E5AB] text-black px-8 py-3.5 text-xs uppercase tracking-[0.2em] font-bold transition-all duration-300 rounded"
                  >
                    Initiate Consultation
                  </button>
                </div>
              </div>
            )}

            {/* Steps 1, 2, 3: Questions */}
            {quizStep >= 1 && quizStep <= 3 && (
              <div className="space-y-8">
                {/* Progress bar */}
                <div className="flex items-center justify-between text-[10px] text-luxury-text-muted font-bold font-sans uppercase tracking-widest">
                  <span>Scent Consultation</span>
                  <span className="text-luxury-gold">Step {quizStep} of 3</span>
                </div>
                <div className="w-full bg-[#1A1A1E] h-[2px] rounded">
                  <div
                    className="bg-luxury-gold h-[2px] rounded transition-all duration-300"
                    style={{ width: `${(quizStep / 3) * 100}%` }}
                  ></div>
                </div>

                <div className="text-center space-y-2">
                  <h3 className="text-xl sm:text-2xl font-serif text-white font-bold uppercase tracking-wide">
                    {QUIZ_QUESTIONS[quizStep - 1].title}
                  </h3>
                  <p className="text-xs text-luxury-text-muted">
                    {QUIZ_QUESTIONS[quizStep - 1].subtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto pt-4">
                  {QUIZ_QUESTIONS[quizStep - 1].options.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => handleSelectAnswer(`Q${quizStep}`, opt.value)}
                      className="border border-luxury-border hover:border-luxury-gold bg-black/40 hover:bg-black/80 text-white text-xs p-5 transition-all duration-300 text-left rounded-xl group flex flex-col justify-between h-28"
                    >
                      <span className="font-semibold tracking-wider font-sans">{opt.text}</span>
                      <span className="text-[10px] text-luxury-gold uppercase tracking-widest font-bold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 self-end mt-4">
                        Select <ArrowRight size={10} />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 4: Result outcome */}
            {quizStep === 4 && recommendedProduct && (
              <div className="space-y-8 max-w-3xl mx-auto">
                <div className="text-center">
                  <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold">
                    Olfactory Alignment Unveiled
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-serif text-white font-bold uppercase tracking-wide mt-1">
                    Your Signature Scent
                  </h3>
                  <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
                </div>

                <div className="flex flex-col md:flex-row items-center gap-8 bg-black/60 p-6 sm:p-8 border border-luxury-border rounded-xl">
                  {/* Recommended Product Image Preview */}
                  <div className="w-48 h-60 bg-black overflow-hidden border border-luxury-border flex-shrink-0 rounded-lg">
                    <img
                      src={recommendedProduct.images[0]}
                      alt={recommendedProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-grow space-y-4">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase tracking-widest text-luxury-gold font-bold">
                        {recommendedProduct.concentration} • {recommendedProduct.family}
                      </span>
                      <h4 className="text-xl sm:text-2xl font-serif text-white font-bold">
                        {recommendedProduct.name}
                      </h4>
                      <p className="text-xs text-luxury-text-muted">
                        SKU: {recommendedProduct.sku} • Volume: {recommendedProduct.volume}
                      </p>
                    </div>

                    <p className="text-xs text-luxury-text-muted leading-relaxed font-light line-clamp-3 sm:line-clamp-none">
                      {recommendedProduct.description}
                    </p>

                    <div className="flex items-center gap-1 text-luxury-gold">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          size={12}
                          fill={idx < Math.round(recommendedProduct.rating) ? "currentColor" : "none"}
                        />
                      ))}
                      <span className="text-[10px] text-luxury-text-muted ml-2">
                        ({recommendedProduct.rating} / 5.0 Rating)
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-3.5 pt-2">
                      <button
                        onClick={() => addToCart(recommendedProduct, 1)}
                        className="bg-luxury-gold hover:bg-[#F3E5AB] text-black px-5 py-2.5 text-[10px] uppercase tracking-widest font-extrabold transition-all rounded inline-flex items-center gap-2"
                      >
                        <ShoppingCart size={13} />
                        Add to Scent Cart
                      </button>
                      <button
                        onClick={() => navigate(`/product/${recommendedProduct.slug}`)}
                        className="bg-[#1F1F23] hover:bg-[#2F2F35] border border-luxury-border text-white px-5 py-2.5 text-[10px] uppercase tracking-widest font-bold transition-all rounded inline-flex items-center gap-2"
                      >
                        <Eye size={13} />
                        View Scent Details
                      </button>
                    </div>
                  </div>
                </div>

                <div className="text-center pt-2">
                  <button
                    onClick={handleResetQuiz}
                    className="text-[10px] uppercase tracking-widest text-luxury-text-muted hover:text-luxury-gold transition-colors inline-flex items-center gap-2 font-bold"
                  >
                    <RefreshCw size={12} />
                    Retake Consultation Quiz
                  </button>
                </div>
              </div>
            )}
          </div>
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
          {currentDisplayProducts.map(product => (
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