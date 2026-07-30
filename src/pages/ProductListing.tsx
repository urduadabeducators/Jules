import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Filter, Star, Heart, GitCompare, RotateCcw, SlidersHorizontal, Search, Layers, ChevronRight, ShieldCheck, Download } from "lucide-react";
import { api, Product, Category } from "../services/api";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/ComparisonContext";
import { ProductCardSkeleton } from "../components/SkeletonLoader";
import EmptyState from "../components/EmptyState";
import SEO from "../components/SEO";

export default function ProductListing() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCompare } = useCompare();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Read URL parameters
  const categoryFilter = searchParams.get("category") || "";
  const coreFilter = searchParams.get("gender") || ""; // mapped to gender param
  const voltageFilter = searchParams.get("family") || ""; // mapped to family param
  const priceFilter = searchParams.get("price") || "";
  const searchFilter = searchParams.get("search") || "";
  const sortParam = searchParams.get("sort") || "featured";

  const [searchInput, setSearchInput] = useState(searchFilter);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.getProducts(), api.getCategories()])
      .then(([fetchedProducts, fetchedCategories]) => {
        setProducts(fetchedProducts);
        setCategories(fetchedCategories);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setSearchInput(searchFilter);
  }, [searchFilter]);

  const handleFilterChange = (key: string, value: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
    setSearchInput("");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleFilterChange("search", searchInput);
  };

  // Dynamic filter arrays
  const coreCounts = ["1 Core", "2 Cores", "3 Cores", "4 Cores"];
  const voltageClasses = ["Low Voltage", "High Voltage", "Solar Cables", "Conductors"];

  // Filter application
  let filteredProducts = products.filter(product => {
    // 1. Category check
    if (categoryFilter) {
      if (categoryFilter === "all-cables") {
        // Show everything
      } else if (categoryFilter === "low-voltage" && product.family !== "Low Voltage") return false;
      else if (categoryFilter === "high-voltage" && product.family !== "High Voltage") return false;
      else if (categoryFilter === "solar-cables" && product.family !== "Solar Cables") return false;
      else if (categoryFilter === "conductors" && product.family !== "Conductors") return false;
    }
    // 2. Core Count check (using genderFilter parameter)
    if (coreFilter && product.gender !== coreFilter) return false;
    // 3. Voltage Class check (using familyFilter parameter)
    if (voltageFilter && product.family !== voltageFilter) return false;
    // 4. Price range check
    if (priceFilter) {
      const [min, max] = priceFilter.split("-").map(Number);
      const cost = product.salePrice || product.price;
      if (max && (cost < min || cost > max)) return false;
      if (!max && cost < min) return false;
    }
    // 5. Search check
    if (searchFilter) {
      const q = searchFilter.toLowerCase();
      const inName = product.name.toLowerCase().includes(q);
      const inNotes = product.topNotes.some(n => n.toLowerCase().includes(q)) || product.baseNotes.some(n => n.toLowerCase().includes(q));
      if (!inName && !inNotes) return false;
    }
    return true;
  });

  // Sort application
  filteredProducts = [...filteredProducts].sort((a, b) => {
    const aPrice = a.salePrice || a.price;
    const bPrice = b.salePrice || b.price;
    if (sortParam === "price-low") return aPrice - bPrice;
    if (sortParam === "price-high") return bPrice - aPrice;
    if (sortParam === "rating") return b.rating - a.rating;
    if (sortParam === "name") return a.name.localeCompare(b.name);
    return 0; // default featured
  });

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Nishan Cables Home",
        "item": "https://nishancables.pk/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Cables Portfolio",
        "item": "https://nishancables.pk/collections/products"
      }
    ]
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-white bg-industrial-dark min-h-screen">
      <SEO
        title="Industrial Wires & Cables Grid Portfolio"
        description="Search and filter through Nishan Cables' complete catalog of Low Voltage, High Voltage, Solar Cables and Bare Copper Conductors."
        jsonLd={breadcrumbSchema}
      />

      <div className="flex flex-col lg:flex-row gap-10 mt-6">
        {/* FILTERS SIDEBAR CARD */}
        <aside className={`w-full lg:w-64 space-y-6 flex-shrink-0 bg-[#151922] border border-industrial-border p-6 rounded-xl shadow-2xl ${showFiltersMobile ? "block" : "hidden lg:block"}`}>
          <div className="flex items-center justify-between border-b border-industrial-border pb-3">
            <span className="text-xs uppercase tracking-[0.2em] font-extrabold flex items-center gap-2 text-white">
              <SlidersHorizontal size={14} className="text-industrial-red" />
              SPEC FILTERS
            </span>
            <button
              onClick={handleResetFilters}
              className="text-[10px] uppercase tracking-widest text-industrial-red hover:underline flex items-center gap-1 font-bold"
            >
              <RotateCcw size={10} />
              Reset
            </button>
          </div>

          {/* Categories Section */}
          <div className="space-y-3">
            <h4 className="text-[10px] uppercase tracking-widest font-extrabold text-luxury-text-muted">Cable Categories</h4>
            <div className="flex flex-col space-y-1">
              {categories.map(cat => {
                const isActive = (!categoryFilter && cat.slug === "all-cables") || categoryFilter === cat.slug;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleFilterChange("category", cat.slug === "all-cables" ? "" : cat.slug)}
                    className={`flex items-center justify-between text-xs py-2.5 px-3 rounded transition-colors ${
                      isActive
                        ? "text-white bg-industrial-red/20 font-bold border border-industrial-red/40"
                        : "text-luxury-text-muted hover:text-white"
                    }`}
                  >
                    <span>{cat.name}</span>
                    {isActive ? (
                      <Layers size={12} className="text-industrial-red" />
                    ) : (
                      <ChevronRight size={12} className="text-luxury-text-muted" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter: Core Count */}
          <div className="space-y-3 border-t border-industrial-border pt-4">
            <h4 className="text-[10px] uppercase tracking-widest font-extrabold text-luxury-text-muted">Core Configuration</h4>
            <div className="flex flex-col space-y-1.5">
              <button
                onClick={() => handleFilterChange("gender", "")}
                className={`text-left text-xs py-1 ${coreFilter === "" ? "text-industrial-red font-bold" : "text-luxury-text-muted hover:text-white"}`}
              >
                ALL CORES
              </button>
              {coreCounts.map(gen => (
                <button
                  key={gen}
                  onClick={() => handleFilterChange("gender", gen)}
                  className={`text-left text-xs py-1 ${coreFilter === gen ? "text-industrial-red font-extrabold" : "text-luxury-text-muted hover:text-white"}`}
                >
                  {gen.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Filter: Voltage Class */}
          <div className="space-y-3 border-t border-industrial-border pt-4">
            <h4 className="text-[10px] uppercase tracking-widest font-extrabold text-luxury-text-muted">Voltage Rating</h4>
            <div className="flex flex-col space-y-1.5">
              <button
                onClick={() => handleFilterChange("family", "")}
                className={`text-left text-xs py-1 ${!voltageFilter ? "text-industrial-red font-bold" : "text-luxury-text-muted hover:text-white"}`}
              >
                ALL VOLTAGES
              </button>
              {voltageClasses.map(fam => (
                <button
                  key={fam}
                  onClick={() => handleFilterChange("family", fam)}
                  className={`text-left text-xs py-1 ${voltageFilter === fam ? "text-industrial-red font-extrabold" : "text-luxury-text-muted hover:text-white"}`}
                >
                  {fam.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Filter: Pricing */}
          <div className="space-y-3 border-t border-industrial-border pt-4">
            <h4 className="text-[10px] uppercase tracking-widest font-extrabold text-luxury-text-muted">Price Range (PKR)</h4>
            <div className="flex flex-col space-y-1.5">
              {[
                { label: "ALL PRICINGS", val: "" },
                { label: "UNDER 15,000", val: "0-15000" },
                { label: "15,000 - 30,000", val: "15000-30000" },
                { label: "ABOVE 30,000", val: "30000-999999" }
              ].map(pr => (
                <button
                  key={pr.label}
                  onClick={() => handleFilterChange("price", pr.val)}
                  className={`text-left text-xs py-1 ${priceFilter === pr.val ? "text-industrial-red font-extrabold" : "text-luxury-text-muted hover:text-white"}`}
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* PRODUCTS AREA */}
        <div className="flex-grow space-y-6">
          {/* Controls header line */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#151922] border border-industrial-border p-4 rounded-xl">
            <form onSubmit={handleSearchSubmit} className="relative w-full sm:max-w-md">
              <input
                type="text"
                placeholder="Search cables by name, core, cross-sectional area..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full bg-[#0F141C] text-white text-xs px-4 py-2.5 pl-10 rounded-full border border-industrial-border focus:outline-none focus:border-industrial-red"
              />
              <Search size={14} className="absolute left-4 top-3 text-luxury-text-muted" />
            </form>
            <div className="text-[10px] uppercase tracking-widest font-extrabold text-industrial-red bg-industrial-red/10 border border-industrial-red/20 px-3.5 py-1.5 rounded">
              SHOWING {filteredProducts.length} PREMIUM CABLES
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 3 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map(product => (
                <div key={product.id} className="group border border-industrial-border bg-[#151922] p-5 relative rounded-lg hover:border-industrial-red/60 transition-all flex flex-col justify-between shadow-xl">
                  {/* Category Tag */}
                  <span className="absolute top-6 left-6 z-10 bg-industrial-red text-white text-[9px] uppercase tracking-widest font-extrabold px-2.5 py-1 rounded">
                    {product.family}
                  </span>

                  {/* Heart Toggle */}
                  <button
                    onClick={() => toggleWishlist(product)}
                    className="absolute top-6 right-6 z-10 p-2 bg-[#0F141C]/85 rounded border border-industrial-border text-white hover:text-industrial-red transition-colors"
                    aria-label="Add to wishlist"
                  >
                    <Heart size={16} fill={isInWishlist(product.id) ? "#E31E24" : "none"} className={isInWishlist(product.id) ? "text-industrial-red" : ""} />
                  </button>

                  <div onClick={() => navigate(`/product/${product.slug}`)} className="cursor-pointer space-y-4">
                    <div className="h-64 overflow-hidden relative bg-[#0F141C] rounded border border-industrial-border/65">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                      {/* Active stock warning counter */}
                      <div className="absolute bottom-3 left-3 right-3 bg-black/80 border border-industrial-border py-2 text-center text-[9px] rounded font-extrabold text-industrial-red animate-pulse">
                        ⚠️ ONLY {product.stockCount} PIECES LEFT IN STOCK!
                      </div>
                    </div>
                    <div className="space-y-1.5 px-1">
                      <p className="text-[10px] text-industrial-red font-extrabold uppercase tracking-widest">{product.gender} • {product.volume}</p>
                      <h3 className="text-base font-sans font-extrabold text-white group-hover:text-industrial-red transition-colors truncate">{product.name}</h3>
                      <div className="flex items-center gap-2 pt-0.5">
                        {product.salePrice ? (
                          <>
                            <span className="text-sm font-sans font-bold text-white">PKR {product.salePrice.toLocaleString()}</span>
                            <span className="text-xs font-sans line-through text-luxury-text-muted">PKR {product.price.toLocaleString()}</span>
                          </>
                        ) : (
                          <span className="text-sm font-sans font-bold text-white">PKR {product.price.toLocaleString()}</span>
                        )}
                      </div>
                      <div className="inline-flex items-center gap-1.5 bg-[#1F2937]/50 px-2.5 py-1 border border-industrial-border text-[9px] font-bold text-amber-400 uppercase tracking-wider rounded mt-2">
                        <ShieldCheck size={10} />
                        99.99% Pure Copper Certified
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-industrial-border/60 flex gap-2">
                    <button
                      onClick={() => addToCart(product, 1)}
                      disabled={!product.inStock}
                      className="flex-grow bg-industrial-red hover:bg-industrial-red-hover text-white py-2.5 text-[10px] uppercase tracking-widest font-extrabold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed rounded"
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
          ) : (
            <EmptyState
              title="No premium cables found"
              description="No Nishan cable creations match your selected filter parameters."
              actionText="Reset All Filters"
              actionLink="/collections/products"
            />
          )}
        </div>
      </div>
    </div>
  );
}