import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Filter, Star, Heart, GitCompare, RotateCcw, SlidersHorizontal, Search, Layers, ChevronRight } from "lucide-react";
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
  const genderFilter = searchParams.get("gender") || "";
  const familyFilter = searchParams.get("family") || "";
  const priceFilter = searchParams.get("price") || "";
  const sillageFilter = searchParams.get("sillage") || "";
  const longevityFilter = searchParams.get("longevity") || "";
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
  const families = Array.from(new Set(products.map(p => p.family)));
  const sillages = Array.from(new Set(products.map(p => p.sillage)));

  // Filter application
  let filteredProducts = products.filter(product => {
    // 1. Category check
    if (categoryFilter) {
      if (categoryFilter === "all-essences") {
        // Show everything
      } else if (categoryFilter === "mens" && product.gender !== "Men" && product.gender !== "Unisex") return false;
      else if (categoryFilter === "womens" && product.gender !== "Women" && product.gender !== "Unisex") return false;
      else if (categoryFilter === "unisex" && product.gender !== "Unisex") return false;
      else if (categoryFilter === "luxury" && product.family !== "Luxury" && product.family !== "Oud") return false;
      else if (categoryFilter === "arabic" && product.family !== "Oud" && product.family !== "Arabic") return false;
    }
    // 2. Gender check
    if (genderFilter && product.gender !== genderFilter) return false;
    // 3. Family check
    if (familyFilter && product.family !== familyFilter) return false;
    // 4. Sillage check
    if (sillageFilter && product.sillage !== sillageFilter) return false;
    // 5. Longevity check
    if (longevityFilter && product.longevity !== longevityFilter) return false;
    // 6. Price range check
    if (priceFilter) {
      const [min, max] = priceFilter.split("-").map(Number);
      const cost = product.salePrice || product.price;
      if (max && (cost < min || cost > max)) return false;
      if (!max && cost < min) return false;
    }
    // 7. Search check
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
        "name": "Maison Home",
        "item": "https://veldet.com/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Formulary",
        "item": "https://veldet.com/collections"
      }
    ]
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-white bg-luxury-bg">
      <SEO
        title="House of Veldet Formulary"
        description="Filter and search across fine extraits, woody florals, and Cambodia Oud collections. Nationwide complimentary delivery."
        jsonLd={breadcrumbSchema}
      />

      <div className="flex flex-col lg:flex-row gap-10 mt-6">
        {/* FILTERS SIDEBAR CARD */}
        <aside className={`w-full lg:w-64 space-y-6 flex-shrink-0 bg-luxury-surface border border-luxury-border p-6 rounded-2xl luxury-shadow ${showFiltersMobile ? "block" : "hidden lg:block"}`}>
          <div className="flex items-center justify-between border-b border-luxury-border pb-3">
            <span className="text-xs uppercase tracking-[0.2em] font-bold flex items-center gap-2 text-white">
              <SlidersHorizontal size={14} className="text-luxury-gold" />
              FILTERS
            </span>
            <button
              onClick={handleResetFilters}
              className="text-[10px] uppercase tracking-widest text-luxury-gold hover:underline flex items-center gap-1 font-semibold"
            >
              <RotateCcw size={10} />
              Reset
            </button>
          </div>

          {/* Categories Section */}
          <div className="space-y-3">
            <h4 className="text-[10px] uppercase tracking-widest font-bold text-luxury-text-muted">Categories</h4>
            <div className="flex flex-col space-y-1">
              {categories.map(cat => {
                const isActive = (!categoryFilter && cat.slug === "all-essences") || categoryFilter === cat.slug;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleFilterChange("category", cat.slug === "all-essences" ? "" : cat.slug)}
                    className={`flex items-center justify-between text-xs py-2 px-3 rounded-md transition-colors ${
                      isActive
                        ? "text-luxury-gold bg-black/40 font-bold border border-luxury-border"
                        : "text-luxury-text-muted hover:text-white"
                    }`}
                  >
                    <span>{cat.name}</span>
                    {isActive ? (
                      <Layers size={12} className="text-luxury-gold" />
                    ) : (
                      <ChevronRight size={12} className="text-luxury-text-muted" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter: Gender */}
          <div className="space-y-3 border-t border-luxury-border/60 pt-4">
            <h4 className="text-[10px] uppercase tracking-widest font-bold text-luxury-text-muted">Gender Affinity</h4>
            <div className="flex flex-col space-y-1.5">
              {["", "Men", "Women", "Unisex"].map(gen => (
                <button
                  key={gen}
                  onClick={() => handleFilterChange("gender", gen)}
                  className={`text-left text-xs py-1 ${genderFilter === gen ? "text-luxury-gold font-bold" : "text-luxury-text-muted hover:text-white"}`}
                >
                  {gen === "" ? "ALL GENDERS" : gen.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Filter: Fragrance Family */}
          <div className="space-y-3 border-t border-luxury-border/60 pt-4">
            <h4 className="text-[10px] uppercase tracking-widest font-bold text-luxury-text-muted">Olfactory Family</h4>
            <div className="flex flex-col space-y-1.5">
              <button
                onClick={() => handleFilterChange("family", "")}
                className={`text-left text-xs py-1 ${!familyFilter ? "text-luxury-gold font-bold" : "text-luxury-text-muted hover:text-white"}`}
              >
                ALL FAMILIES
              </button>
              {families.map(fam => (
                <button
                  key={fam}
                  onClick={() => handleFilterChange("family", fam)}
                  className={`text-left text-xs py-1 ${familyFilter === fam ? "text-luxury-gold font-bold" : "text-luxury-text-muted hover:text-white"}`}
                >
                  {fam.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Filter: Pricing */}
          <div className="space-y-3 border-t border-luxury-border/60 pt-4">
            <h4 className="text-[10px] uppercase tracking-widest font-bold text-luxury-text-muted">Pricing (PKR)</h4>
            <div className="flex flex-col space-y-1.5">
              {[
                { label: "ALL PRICING", val: "" },
                { label: "UNDER 10,000", val: "0-10000" },
                { label: "10,000 - 20,000", val: "10000-20000" },
                { label: "ABOVE 20,000", val: "20000-999999" }
              ].map(pr => (
                <button
                  key={pr.label}
                  onClick={() => handleFilterChange("price", pr.val)}
                  className={`text-left text-xs py-1 ${priceFilter === pr.val ? "text-luxury-gold font-bold" : "text-luxury-text-muted hover:text-white"}`}
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* PRODUCTS AREA */}
        <div className="flex-grow space-y-6">
          {/* Controls header line: Search and showing counters */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-luxury-surface border border-luxury-border p-4 rounded-xl">
            <form onSubmit={handleSearchSubmit} className="relative w-full sm:max-w-md">
              <input
                type="text"
                placeholder="Search perfumes by name, category, olfactory notes..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full bg-black text-white text-xs px-4 py-2.5 pl-10 rounded-full border border-luxury-border focus:outline-none focus:border-luxury-gold"
              />
              <Search size={14} className="absolute left-4 top-3 text-luxury-text-muted" />
            </form>
            <div className="text-[10px] uppercase tracking-widest font-bold text-luxury-gold">
              SHOWING {filteredProducts.length} PERFUMES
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
                <div key={product.id} className="group border border-luxury-border bg-luxury-surface p-4 relative luxury-shadow luxury-shadow-hover transition-all flex flex-col justify-between rounded-lg">
                  {/* Gold Label tag */}
                  <span className="absolute top-6 left-6 z-10 bg-luxury-gold/90 text-black text-[9px] uppercase tracking-widest font-extrabold px-2.5 py-1 rounded">
                    {product.family === "Oud" ? "ARABIC" : product.gender === "Unisex" ? "UNISEX" : "LUXURY"}
                  </span>

                  {/* Heart Toggle */}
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
          ) : (
            <EmptyState
              title="No formulations found"
              description="No exclusive House of Veldet creations match your selected attributes."
              actionText="Reset All Filters"
              actionLink="/collections"
            />
          )}
        </div>
      </div>
    </div>
  );
}