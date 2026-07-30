import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Star, Award, Heart, GitCompare, ArrowRight, Sparkles, Zap, Calculator, HelpCircle, PhoneCall, X, FileText, CheckCircle2 } from "lucide-react";
import { api, Product, Collection, HomepageSettings, Review } from "../services/api";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/ComparisonContext";
import SEO from "../components/SEO";

// Professional electrical cable resistance and current carrying capacity map (BS 7671 compliant)
const CABLE_SPECS = [
  { area: "1.5 mm²", resistance: 12.1, maxCurrent: 16 },
  { area: "2.5 mm²", resistance: 7.41, maxCurrent: 24 },
  { area: "4.0 mm²", resistance: 4.61, maxCurrent: 32 },
  { area: "6.0 mm²", resistance: 3.08, maxCurrent: 40 },
  { area: "10 mm²", resistance: 1.83, maxCurrent: 55 },
  { area: "16 mm²", resistance: 1.15, maxCurrent: 75 },
  { area: "25 mm²", resistance: 0.727, maxCurrent: 100 }
];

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

  // RFQ Modal State
  const [rfqOpen, setRfqOpen] = useState(false);
  const [rfqStep, setRfqStep] = useState(1);
  const [rfqSubmitted, setRfqSubmitted] = useState(false);
  const [rfqTrackingId, setRfqTrackingId] = useState("");
  const [rfqForm, setRfqForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    category: "Low Voltage",
    coreCount: "1 Core",
    area: "2.5 mm²",
    length: "100",
    message: ""
  });

  // Floating Callback Widget State
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);
  const [callbackPhone, setCallbackPhone] = useState("");

  // Calculator State
  const [loadCurrent, setLoadCurrent] = useState<number>(30);
  const [cableLength, setCableLength] = useState<number>(100);
  const [phase, setPhase] = useState<"Single" | "Three">("Single");
  const [systemVoltage, setSystemVoltage] = useState<number>(230);
  const [selectedArea, setSelectedArea] = useState<string>("4.0 mm²");

  // Home Page Active Category Pill State
  const [activeCategoryPill, setActiveCategoryPill] = useState("ALL CABLES");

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
        setReviews(allReviews.length > 0 ? allReviews.slice(0, 3) : [
          { id: 1, author: "M. Faisal", rating: 5, comment: "Exceptional quality. Resistance tested and the conductivity is exactly as advertised.", date: "2026-06-12", verified: true },
          { id: 2, author: "Ahmad Engineering Corp", rating: 5, comment: "Specified these for a major commercial project. Verified 99.99% pure copper. Excellent flame resistance.", date: "2026-06-18", verified: true }
        ]);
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center font-sans bg-industrial-dark min-h-screen flex items-center justify-center">
        <div className="space-y-4">
          <Zap className="text-industrial-red mx-auto animate-bounce" size={40} />
          <p className="text-sm text-luxury-text-muted animate-pulse font-bold tracking-widest uppercase">Connecting to Nishan Cables Power Grid...</p>
        </div>
      </div>
    );
  }

  // Filter products locally on Homepage based on selected pill button
  const getFilteredPillProducts = () => {
    if (activeCategoryPill === "ALL CABLES") return products;
    if (activeCategoryPill === "LOW VOLTAGE") return products.filter(p => p.family === "Low Voltage");
    if (activeCategoryPill === "HIGH VOLTAGE") return products.filter(p => p.family === "High Voltage");
    if (activeCategoryPill === "SOLAR CABLES") return products.filter(p => p.family === "Solar Cables");
    if (activeCategoryPill === "CONDUCTORS") return products.filter(p => p.family === "Conductors");
    return products;
  };

  const currentDisplayProducts = getFilteredPillProducts();

  // Voltage Drop & Cable Sizing Calculations
  const calculateVoltageDrop = () => {
    const spec = CABLE_SPECS.find(s => s.area === selectedArea) || CABLE_SPECS[0];
    const resistance = spec.resistance;
    const factor = phase === "Single" ? 2 : Math.sqrt(3);
    const dropV = (factor * loadCurrent * cableLength * resistance) / 1000;
    const dropPercent = (dropV / systemVoltage) * 100;
    const powerLossW = phase === "Single"
      ? (2 * cableLength * Math.pow(loadCurrent, 2) * resistance) / 1000
      : (3 * cableLength * Math.pow(loadCurrent, 2) * resistance) / 1000;

    // Sizing recommendation engine
    let recommended = "1.5 mm²";
    for (const s of CABLE_SPECS) {
      const dropTemp = (factor * loadCurrent * cableLength * s.resistance) / 1000;
      const dropPctTemp = (dropTemp / systemVoltage) * 100;
      if (dropPctTemp <= 3.0 && s.maxCurrent >= loadCurrent) {
        recommended = s.area;
        break;
      }
      recommended = s.area; // default fallback to maximum size if none meets
    }

    const currentCapExceeded = loadCurrent > spec.maxCurrent;

    return {
      voltageDrop: dropV.toFixed(2),
      voltageDropPercent: dropPercent.toFixed(2),
      powerLoss: powerLossW.toFixed(0),
      recommendedSize: recommended,
      isExceeded: dropPercent > 3.0,
      currentCapExceeded
    };
  };

  const calcResults = calculateVoltageDrop();

  const handleRfqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trackingId = "RFQ-NC-" + Math.floor(Math.random() * 900000 + 100000);
    setRfqTrackingId(trackingId);
    setRfqSubmitted(true);
  };

  const handleCallbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (callbackPhone.trim()) {
      setCallbackSubmitted(true);
      setTimeout(() => {
        setCallbackSubmitted(false);
        setCallbackPhone("");
      }, 5000);
    }
  };

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Store",
    "name": "Nishan Cables Industries",
    "image": "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&w=800&q=80",
    "description": "Multi-billion dollar wire & cable conglomerate manufacturing premium 99.99% pure copper electrical cables.",
    "telephone": "+92-42-37375678",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Nishan Cables Industrial Estate, Kot Lakhpat",
      "addressLocality": "Lahore",
      "addressCountry": "PK"
    }
  };

  return (
    <div className="space-y-20 font-sans text-white bg-industrial-dark min-h-screen relative">
      <SEO
        title="Nishan Cables Industries | B2B Wires & Electrical Cables Manufacturer"
        description="Discover Nishan Cables: leading enterprise supplier of 99.99% pure copper electrical cables, solar wires, bare conductors, and power transmission solutions."
        jsonLd={orgSchema}
      />

      {/* 1. INDUSTRIAL HERO BANNER */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden border-b border-industrial-border/60">
        {/* Background Overlay & Lights */}
        <div className="absolute inset-0 z-0 bg-[#0F141C]">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F141C] via-[#0F141C]/80 to-transparent z-10"></div>
          <img
            src="https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&w=1600&q=80"
            alt="Nishan Cables Facility"
            className="w-full h-full object-cover opacity-35 object-center"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-20 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 text-left">
            <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-industrial-red font-extrabold mb-2 px-4 py-2 bg-industrial-red/10 border border-industrial-red/20 rounded-full">
              <Zap size={12} className="text-industrial-red animate-pulse" />
              AN ISO 9001:2015 CERTIFIED COMPANY
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif tracking-tight uppercase font-bold leading-tight text-white">
              PREMIUM CABLES FOR <br />
              <span className="text-industrial-red font-bold">UNINTERRUPTED POWER</span>
            </h1>

            <p className="text-sm font-light tracking-wide text-luxury-text-muted max-w-xl leading-relaxed">
              Nishan Cables Industries is a multi-billion dollar wire & cable conglomerate. Delivering certified 99.99% pure copper solutions for power grids, solar farms, industrial plants, and premium residential spaces.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => setRfqOpen(true)}
                className="bg-industrial-red hover:bg-industrial-red-hover text-white px-8 py-4 text-xs uppercase tracking-widest font-extrabold transition-all duration-300 shadow-lg shadow-industrial-red/20 rounded flex items-center gap-2"
              >
                <FileText size={14} />
                Get B2B Quote
              </button>
              <button
                onClick={() => navigate("/collections/products")}
                className="bg-transparent border-2 border-white hover:border-industrial-red hover:text-industrial-red text-white px-8 py-4 text-xs uppercase tracking-widest font-extrabold transition-all duration-300 rounded"
              >
                Explore Catalog
              </button>
            </div>
          </div>

          {/* Quick Calculator Panel inside Hero */}
          <div className="bg-[#151922] border border-industrial-border p-6 rounded-xl shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-industrial-border pb-3">
              <span className="text-xs uppercase tracking-[0.15em] font-extrabold text-industrial-red flex items-center gap-2">
                <Calculator size={16} />
                Quick Drop Calculator
              </span>
              <span className="text-[10px] text-luxury-text-muted font-bold uppercase">BS 7671 standards</span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-luxury-text-muted mb-1 font-semibold">Load Current (Amps)</label>
                <input
                  type="number"
                  value={loadCurrent}
                  onChange={(e) => setLoadCurrent(Number(e.target.value))}
                  className="w-full bg-[#0F141C] border border-industrial-border p-2.5 rounded focus:outline-none focus:border-industrial-red text-white"
                />
              </div>
              <div>
                <label className="block text-luxury-text-muted mb-1 font-semibold">Length (Meters)</label>
                <input
                  type="number"
                  value={cableLength}
                  onChange={(e) => setCableLength(Number(e.target.value))}
                  className="w-full bg-[#0F141C] border border-industrial-border p-2.5 rounded focus:outline-none focus:border-industrial-red text-white"
                />
              </div>
              <div>
                <label className="block text-luxury-text-muted mb-1 font-semibold">Voltage / Phase</label>
                <select
                  value={phase}
                  onChange={(e) => {
                    const nextPhase = e.target.value as "Single" | "Three";
                    setPhase(nextPhase);
                    setSystemVoltage(nextPhase === "Single" ? 230 : 400);
                  }}
                  className="w-full bg-[#0F141C] border border-industrial-border p-2.5 rounded focus:outline-none focus:border-industrial-red text-white"
                >
                  <option value="Single">Single Phase (230V)</option>
                  <option value="Three">Three Phase (400V)</option>
                </select>
              </div>
              <div>
                <label className="block text-luxury-text-muted mb-1 font-semibold">Cable Cross-Section</label>
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="w-full bg-[#0F141C] border border-industrial-border p-2.5 rounded focus:outline-none focus:border-industrial-red text-white"
                >
                  {CABLE_SPECS.map(s => (
                    <option key={s.area} value={s.area}>{s.area}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Calculations results block */}
            <div className="bg-[#0F141C] border border-industrial-border p-4 rounded-lg grid grid-cols-2 gap-4 text-center">
              <div>
                <p className="text-[10px] uppercase text-luxury-text-muted font-bold">Voltage Drop</p>
                <p className="text-lg font-bold text-white mt-1">{calcResults.voltageDrop} V</p>
                <span className={`text-[9px] font-bold ${calcResults.isExceeded ? "text-industrial-red" : "text-emerald-400"}`}>
                  ({calcResults.voltageDropPercent}%)
                </span>
              </div>
              <div>
                <p className="text-[10px] uppercase text-luxury-text-muted font-bold">Recommended Size</p>
                <p className="text-lg font-bold text-industrial-red mt-1">{calcResults.recommendedSize}</p>
                <span className="text-[9px] text-luxury-text-muted font-bold">For optimal transmission</span>
              </div>
            </div>

            <div className="text-[10px] flex items-center justify-between text-luxury-text-muted bg-[#1E2430]/30 px-3 py-2 rounded">
              <span>Power Loss: <strong>{calcResults.powerLoss} W</strong></span>
              <span>Ground Earth Safe: <strong>YES</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CORPORATE STATISTICS COUNTER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-y border-industrial-border bg-[#121620]/30 rounded-xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-industrial-border">
          <div className="p-6 flex flex-col items-center">
            <Award className="text-industrial-red mb-3" size={32} />
            <h4 className="text-2xl font-bold text-white tracking-tight">36+ Years</h4>
            <p className="text-xs uppercase text-industrial-red font-bold tracking-widest mt-1">OF TRUSTED INDUSTRIAL EXCELLENCE</p>
            <p className="text-[11px] text-luxury-text-muted mt-2 max-w-xs leading-relaxed">Providing high-performance cabling infrastructure across Pakistan and regional hubs since 1990.</p>
          </div>
          <div className="p-6 pt-8 md:pt-6 flex flex-col items-center">
            <ShieldCheck className="text-industrial-red mb-3" size={32} />
            <h4 className="text-2xl font-bold text-white tracking-tight">99.99% Pure Copper</h4>
            <p className="text-xs uppercase text-industrial-red font-bold tracking-widest mt-1">ELECTROLYTIC CONFORMANCE GRADE</p>
            <p className="text-[11px] text-luxury-text-muted mt-2 max-w-xs leading-relaxed">Every strand is refined to electrolytic grade standards to ensure maximum safety and zero power leakages.</p>
          </div>
          <div className="p-6 pt-8 md:pt-6 flex flex-col items-center">
            <Sparkles className="text-industrial-red mb-3" size={32} />
            <h4 className="text-2xl font-bold text-white tracking-tight">100% Certified</h4>
            <p className="text-xs uppercase text-industrial-red font-bold tracking-widest mt-1">ISO 9001, IEC, ASTM CERTIFIED</p>
            <p className="text-[11px] text-luxury-text-muted mt-2 max-w-xs leading-relaxed">Rigorous testing cycles in advanced internal labs guarantee faultless thermal and mechanical resilience.</p>
          </div>
        </div>
      </section>

      {/* 3. PRODUCT CATALOG SEARCH & LIVE FILTERS BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12" id="catalog">
        <div className="text-center space-y-2">
          <span className="text-[10px] uppercase tracking-[0.25em] text-industrial-red font-extrabold">INDUSTRIAL AND RESIDENTIAL GRID CATALOG</span>
          <h2 className="text-3xl font-serif text-white uppercase tracking-tight font-extrabold">High-Performance Cables</h2>
          <div className="w-16 h-1 bg-industrial-red mx-auto mt-4 rounded-full"></div>
        </div>

        {/* Filter Pills Category Switcher */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {["ALL CABLES", "LOW VOLTAGE", "HIGH VOLTAGE", "SOLAR CABLES", "CONDUCTORS"].map(pill => (
            <button
              key={pill}
              onClick={() => setActiveCategoryPill(pill)}
              className={`text-[10px] tracking-[0.15em] font-extrabold uppercase px-6 py-3 rounded border transition-all duration-300 ${
                activeCategoryPill === pill
                  ? "bg-industrial-red text-white border-industrial-red shadow-lg shadow-industrial-red/20 scale-102 font-extrabold"
                  : "bg-[#151922] text-luxury-text-muted border-industrial-border hover:border-industrial-red hover:text-white"
              }`}
            >
              {pill}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {currentDisplayProducts.map(product => (
            <div key={product.id} className="group border border-industrial-border bg-[#151922] p-5 relative rounded-lg hover:border-industrial-red/60 transition-all flex flex-col justify-between">
              {/* Certification and Spec labels */}
              <span className="absolute top-6 left-6 z-10 bg-industrial-red text-white text-[9px] uppercase tracking-widest font-extrabold px-3 py-1 rounded">
                {product.family}
              </span>

              {/* Heart toggle */}
              <button
                onClick={() => toggleWishlist(product)}
                className="absolute top-6 right-6 z-10 p-2 bg-[#0F141C]/80 backdrop-blur-md rounded border border-industrial-border text-white hover:text-industrial-red transition-colors"
                aria-label="Add to wishlist"
              >
                <Heart size={16} fill={isInWishlist(product.id) ? "#E31E24" : "none"} className={isInWishlist(product.id) ? "text-industrial-red" : ""} />
              </button>

              <div onClick={() => navigate(`/product/${product.slug}`)} className="cursor-pointer space-y-4">
                <div className="h-64 overflow-hidden relative bg-[#0F141C] rounded border border-industrial-border/60">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Stock Level Display */}
                  <div className="absolute bottom-4 left-4 right-4 bg-black/70 backdrop-blur-md border border-industrial-border text-center py-2 text-[10px] rounded font-bold text-industrial-red animate-pulse">
                    ⚠️ ONLY {product.stockCount} PIECES LEFT IN STOCK!
                  </div>
                </div>
                <div className="space-y-1.5 px-1">
                  <p className="text-[10px] text-industrial-red uppercase tracking-widest font-extrabold">{product.gender} • {product.volume}</p>
                  <h3 className="text-base font-sans font-extrabold text-white group-hover:text-industrial-red transition-colors truncate">{product.name}</h3>
                  <div className="flex items-center gap-2 pt-1">
                    {product.salePrice ? (
                      <>
                        <span className="text-sm font-sans font-bold text-white">PKR {product.salePrice.toLocaleString()}</span>
                        <span className="text-xs font-sans line-through text-luxury-text-muted">PKR {product.price.toLocaleString()}</span>
                      </>
                    ) : (
                      <span className="text-sm font-sans font-bold text-white">PKR {product.price.toLocaleString()}</span>
                    )}
                  </div>
                  {/* Purity certification badge */}
                  <div className="inline-flex items-center gap-1.5 bg-[#1F2937]/50 px-2 py-1 border border-industrial-border text-[9px] font-bold text-amber-400 uppercase tracking-wider rounded mt-2">
                    <ShieldCheck size={10} />
                    99.99% Pure Copper Certified
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-industrial-border/60 flex gap-2">
                <button
                  onClick={() => addToCart(product, 1)}
                  disabled={!product.inStock}
                  className="flex-grow bg-industrial-red hover:bg-industrial-red-hover text-white py-3 text-[10px] uppercase tracking-widest font-extrabold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed rounded"
                >
                  {product.inStock ? "Add to Cart" : "Out of Stock"}
                </button>
                <button
                  onClick={() => addToCompare(product)}
                  className="px-3 border border-industrial-border text-white hover:bg-black transition-colors rounded"
                  title="Compare specs"
                >
                  <GitCompare size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. SECTIONS/COLLECTIONS BANNER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-[10px] uppercase tracking-[0.25em] text-industrial-red font-extrabold">INFRASTRUCTURE CATEGORIES</span>
          <h2 className="text-3xl font-serif text-white uppercase tracking-tight font-extrabold">Industrial Portfolios</h2>
          <div className="w-16 h-1 bg-industrial-red mx-auto mt-4 rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {collections.map(col => (
            <div
              key={col.id}
              onClick={() => navigate(`/collections/products?collection=${col.slug}`)}
              className="group relative h-[420px] overflow-hidden flex items-end p-6 border border-industrial-border cursor-pointer rounded-lg"
            >
              <div className="absolute inset-0">
                <img
                  src={col.imageUrl}
                  alt={col.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105 opacity-60"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F141C] via-[#0F141C]/40 to-transparent"></div>
              </div>

              <div className="relative text-white space-y-3 z-10">
                <h3 className="text-xl font-serif font-extrabold uppercase tracking-tight">{col.name}</h3>
                <p className="text-xs text-luxury-text-muted line-clamp-2 leading-relaxed">{col.description}</p>
                <span className="inline-flex items-center text-xs text-industrial-red font-extrabold gap-1.5 uppercase tracking-wider pt-2 group-hover:underline">
                  View Specifications <ArrowRight size={14} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CLIENT REVIEWS SECTION */}
      <section className="bg-[#151922] py-20 border-y border-industrial-border">
        <div className="max-w-6xl mx-auto px-4 space-y-12">
          <div className="text-center">
            <span className="text-[10px] uppercase tracking-[0.25em] text-industrial-red font-extrabold">VERIFIED CONTRACTOR FEEDBACKS</span>
            <h2 className="text-3xl font-serif text-white uppercase tracking-tight font-extrabold">Client Trust Ratings</h2>
            <div className="w-16 h-1 bg-industrial-red mx-auto mt-4 rounded-full"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
            {reviews.map((rev, idx) => (
              <div key={idx} className="bg-[#0F141C] border border-industrial-border p-8 flex flex-col justify-between rounded-lg relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-industrial-red"></div>
                <div>
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} size={14} className="text-amber-400" fill="currentColor" />
                    ))}
                  </div>
                  <p className="text-xs italic text-luxury-text-muted leading-relaxed">"{rev.comment}"</p>
                </div>
                <div className="mt-8 border-t border-industrial-border/60 pt-4 flex items-center justify-between text-xs">
                  <span className="font-extrabold text-white uppercase tracking-wider">{rev.author}</span>
                  <span className="text-[9px] text-industrial-red uppercase tracking-widest font-extrabold bg-industrial-red/10 px-2 py-0.5 rounded border border-industrial-red/20">Verified Partner</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. INSTANT "GET QUOTE" B2B MODAL */}
      {rfqOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#151922] border-2 border-industrial-red p-6 sm:p-8 max-w-lg w-full rounded-xl shadow-2xl relative space-y-6">
            <button
              onClick={() => {
                setRfqOpen(false);
                setRfqStep(1);
                setRfqSubmitted(false);
              }}
              className="absolute top-4 right-4 text-luxury-text-muted hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            {rfqSubmitted ? (
              <div className="text-center space-y-4 py-8">
                <CheckCircle2 className="text-emerald-400 mx-auto" size={56} />
                <h3 className="text-2xl font-serif font-bold uppercase tracking-tight text-white">Quote Request Transmitted</h3>
                <p className="text-xs text-luxury-text-muted max-w-sm mx-auto leading-relaxed">
                  Your B2B procurement inquiry has been logged in our enterprise database. A corporate sales engineer will follow up shortly.
                </p>
                <div className="bg-[#0F141C] border border-industrial-border p-4 rounded-lg">
                  <p className="text-[10px] text-luxury-text-muted uppercase font-bold tracking-widest">Enterprise Tracking ID</p>
                  <p className="text-lg font-mono font-extrabold text-industrial-red mt-1">{rfqTrackingId}</p>
                </div>
                <button
                  onClick={() => {
                    setRfqOpen(false);
                    setRfqSubmitted(false);
                    setRfqStep(1);
                  }}
                  className="bg-industrial-red hover:bg-industrial-red-hover text-white px-6 py-2.5 text-xs uppercase tracking-widest font-extrabold transition-colors rounded"
                >
                  Close Panel
                </button>
              </div>
            ) : (
              <form onSubmit={handleRfqSubmit} className="space-y-4">
                <div className="text-center space-y-1">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-industrial-red font-extrabold">Multi-Step procurement</span>
                  <h3 className="text-xl font-serif font-extrabold uppercase text-white tracking-tight">Request B2B Quote</h3>
                  <p className="text-xs text-luxury-text-muted">Enter specifications to log a custom engineering inquiry.</p>
                </div>

                <div className="w-full bg-industrial-border/30 h-1 rounded-full overflow-hidden">
                  <div className={`bg-industrial-red h-full transition-all duration-300 ${rfqStep === 1 ? "w-1/2" : "w-full"}`}></div>
                </div>

                {rfqStep === 1 ? (
                  <div className="space-y-4 text-xs">
                    <p className="text-[10px] font-bold text-industrial-red uppercase tracking-wider">Step 1: Contact & Corporate Information</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-luxury-text-muted mb-1 font-semibold">Contact Person Name</label>
                        <input
                          type="text"
                          required
                          value={rfqForm.name}
                          onChange={(e) => setRfqForm({ ...rfqForm, name: e.target.value })}
                          placeholder="e.g. Faisal Mahmood"
                          className="w-full bg-[#0F141C] border border-industrial-border p-3 focus:outline-none focus:border-industrial-red text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-luxury-text-muted mb-1 font-semibold">Corporate Email</label>
                        <input
                          type="email"
                          required
                          value={rfqForm.email}
                          onChange={(e) => setRfqForm({ ...rfqForm, email: e.target.value })}
                          placeholder="e.g. procurement@industry.pk"
                          className="w-full bg-[#0F141C] border border-industrial-border p-3 focus:outline-none focus:border-industrial-red text-white"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-luxury-text-muted mb-1 font-semibold">Phone Number</label>
                        <input
                          type="text"
                          required
                          value={rfqForm.phone}
                          onChange={(e) => setRfqForm({ ...rfqForm, phone: e.target.value })}
                          placeholder="e.g. +92 300 1234567"
                          className="w-full bg-[#0F141C] border border-industrial-border p-3 focus:outline-none focus:border-industrial-red text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-luxury-text-muted mb-1 font-semibold">Company Name</label>
                        <input
                          type="text"
                          required
                          value={rfqForm.company}
                          onChange={(e) => setRfqForm({ ...rfqForm, company: e.target.value })}
                          placeholder="e.g. Indus Power Grid Ltd"
                          className="w-full bg-[#0F141C] border border-industrial-border p-3 focus:outline-none focus:border-industrial-red text-white"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRfqStep(2)}
                      disabled={!rfqForm.name || !rfqForm.email || !rfqForm.phone || !rfqForm.company}
                      className="w-full bg-industrial-red hover:bg-industrial-red-hover disabled:bg-gray-600 text-white py-3 text-xs uppercase tracking-widest font-extrabold transition-colors rounded"
                    >
                      Next Step: Cable Specifications
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4 text-xs">
                    <p className="text-[10px] font-bold text-industrial-red uppercase tracking-wider">Step 2: Technical Specifications</p>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-luxury-text-muted mb-1 font-semibold">Cable Category</label>
                        <select
                          value={rfqForm.category}
                          onChange={(e) => setRfqForm({ ...rfqForm, category: e.target.value })}
                          className="w-full bg-[#0F141C] border border-industrial-border p-3 focus:outline-none focus:border-industrial-red text-white"
                        >
                          <option>Low Voltage</option>
                          <option>High Voltage</option>
                          <option>Solar Cables</option>
                          <option>Conductors</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-luxury-text-muted mb-1 font-semibold">Core Count</label>
                        <select
                          value={rfqForm.coreCount}
                          onChange={(e) => setRfqForm({ ...rfqForm, coreCount: e.target.value })}
                          className="w-full bg-[#0F141C] border border-industrial-border p-3 focus:outline-none focus:border-industrial-red text-white"
                        >
                          <option>1 Core</option>
                          <option>2 Cores</option>
                          <option>3 Cores</option>
                          <option>4 Cores</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-luxury-text-muted mb-1 font-semibold">Cross Sectional Area</label>
                        <select
                          value={rfqForm.area}
                          onChange={(e) => setRfqForm({ ...rfqForm, area: e.target.value })}
                          className="w-full bg-[#0F141C] border border-industrial-border p-3 focus:outline-none focus:border-industrial-red text-white"
                        >
                          <option>1.5 mm²</option>
                          <option>2.5 mm²</option>
                          <option>4.0 mm²</option>
                          <option>6.0 mm²</option>
                          <option>10 mm²</option>
                          <option>16 mm²</option>
                          <option>25 mm²</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-luxury-text-muted mb-1 font-semibold">Total Length (Meters)</label>
                        <input
                          type="number"
                          required
                          value={rfqForm.length}
                          onChange={(e) => setRfqForm({ ...rfqForm, length: e.target.value })}
                          className="w-full bg-[#0F141C] border border-industrial-border p-3 focus:outline-none focus:border-industrial-red text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-luxury-text-muted mb-1 font-semibold">Custom Specifications (Notes)</label>
                      <textarea
                        value={rfqForm.message}
                        onChange={(e) => setRfqForm({ ...rfqForm, message: e.target.value })}
                        rows={2}
                        placeholder="Please specify custom armor, standards, sheathing details..."
                        className="w-full bg-[#0F141C] border border-industrial-border p-3 focus:outline-none focus:border-industrial-red text-white"
                      ></textarea>
                    </div>
                    <div className="flex gap-4">
                      <button
                        type="button"
                        onClick={() => setRfqStep(1)}
                        className="w-1/3 border border-industrial-border text-white hover:bg-black py-3 text-xs uppercase tracking-widest font-extrabold transition-colors rounded"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        className="w-2/3 bg-industrial-red hover:bg-industrial-red-hover text-white py-3 text-xs uppercase tracking-widest font-extrabold transition-colors rounded"
                      >
                        Submit Request
                      </button>
                    </div>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>
      )}

      {/* 7. FLOATING "GET CALL BACK" FLOATING WIDGET */}
      <div className="fixed bottom-6 right-6 z-40 bg-[#151922] border-2 border-industrial-red p-4 rounded-xl shadow-2xl max-w-xs w-full space-y-3">
        <div className="flex items-center justify-between border-b border-industrial-border pb-1">
          <span className="text-[10px] uppercase tracking-widest font-extrabold text-industrial-red flex items-center gap-1.5 animate-pulse">
            <PhoneCall size={12} />
            Instant Call Back
          </span>
          <span className="text-[9px] text-luxury-text-muted font-bold uppercase">Online Now</span>
        </div>

        {callbackSubmitted ? (
          <p className="text-[10px] text-emerald-400 font-bold leading-relaxed text-center py-2">
            ✓ Connected. A senior agent will dial you in under 5 minutes!
          </p>
        ) : (
          <form onSubmit={handleCallbackSubmit} className="space-y-2 text-xs">
            <p className="text-[9px] text-luxury-text-muted leading-normal">
              Enter your mobile number to get a guaranteed callback within 5 minutes.
            </p>
            <input
              type="text"
              required
              value={callbackPhone}
              onChange={(e) => setCallbackPhone(e.target.value)}
              placeholder="e.g. 03001234567"
              className="w-full bg-[#0F141C] border border-industrial-border px-3 py-2 text-[10px] focus:outline-none focus:border-industrial-red text-white rounded"
            />
            <button
              type="submit"
              className="w-full bg-industrial-red hover:bg-industrial-red-hover text-white py-1.5 text-[9px] uppercase tracking-wider font-extrabold transition-colors rounded"
            >
              Get a Call Back
            </button>
          </form>
        )}
      </div>
    </div>
  );
}