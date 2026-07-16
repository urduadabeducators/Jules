import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Filter, Star, Heart, GitCompare, RotateCcw, SlidersHorizontal } from "lucide-react";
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
  };

  // Dynamic filter arrays
  const families = Array.from(new Set(products.map(p => p.family)));
  const sillages = Array.from(new Set(products.map(p => p.sillage)));
  const longevities = Array.from(new Set(products.map(p => p.longevity)));

  // Filter application
  let filteredProducts = products.filter(product => {
    // 1. Category check
    if (categoryFilter) {
      const matchCategory = categories.find(c => c.slug === categoryFilter);
      if (matchCategory) {
        const catNameLower = matchCategory.name.toLowerCase();
        const isSet = catNameLower.includes("sets") || catNameLower.includes("discovery");
        if (isSet) {
          if (categoryFilter === "discovery-sets" && product.family !== "Discovery Sets") return false;
          if (categoryFilter === "gift-sets" && product.family !== "Gift Sets" && product.family !== "Discovery Sets") return false;
        } else if (categoryFilter === "mens" && product.gender !== "Men" && product.gender !== "Unisex") return false;
        else if (categoryFilter === "womens" && product.gender !== "Women" && product.gender !== "Unisex") return false;
        else if (categoryFilter === "unisex" && product.gender !== "Unisex") return false;
        else if (categoryFilter === "arabian" && product.family !== "Oud" && product.family !== "Oriental") return false;
      }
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      <SEO
        title="House of Veldet Formulary"
        description="Filter and search across fine extraits, woody florals, and Cambodia Oud collections. Nationwide complimentary delivery."
        jsonLd={breadcrumbSchema}
      />
      {/* Title */}
      <div className="mb-8 border-b border-luxury-border pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif text-luxury-text font-bold">The Scent Formulary</h1>
          <p className="text-sm text-luxury-text-muted mt-1">Explore ultra-premium formulations by the House of Veldet.</p>
        </div>
        <div className="flex items-center gap-4 self-start md:self-auto">
          {/* Sort Selection */}
          <select
            value={sortParam}
            onChange={(e) => handleFilterChange("sort", e.target.value)}
            className="bg-white border border-luxury-border px-3 py-2 text-xs uppercase tracking-wider font-semibold focus:outline-none focus:border-luxury-gold"
          >
            <option value="featured">Featured Collections</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="name">Alphabetical</option>
          </select>

          {/* Mobile filter toggle */}
          <button
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className="lg:hidden flex items-center gap-2 border border-luxury-border px-4 py-2 text-xs uppercase tracking-wider font-semibold bg-white"
          >
            <SlidersHorizontal size={14} />
            Filters
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-10">
        {/* FILTERS COMPONENT */}
        <aside className={`w-full lg:w-64 space-y-6 flex-shrink-0 ${showFiltersMobile ? "block" : "hidden lg:block"}`}>
          <div className="flex items-center justify-between border-b border-luxury-border pb-3">
            <span className="text-sm uppercase tracking-widest font-bold flex items-center gap-2 text-luxury-text">
              <Filter size={16} />
              Refine Scents
            </span>
            <button
              onClick={handleResetFilters}
              className="text-xs text-luxury-gold hover:underline flex items-center gap-1 font-medium"
            >
              <RotateCcw size={12} />
              Reset
            </button>
          </div>

          {/* Filter: Category */}
          <div className="space-y-2">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-luxury-text">Scent Anthology</h4>
            <div className="flex flex-col space-y-1.5">
              <button
                onClick={() => handleFilterChange("category", "")}
                className={`text-left text-sm ${!categoryFilter ? "text-luxury-gold font-semibold" : "text-luxury-text-muted hover:text-luxury-text"}`}
              >
                All Anthologies
              </button>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => handleFilterChange("category", cat.slug)}
                  className={`text-left text-sm ${categoryFilter === cat.slug ? "text-luxury-gold font-semibold" : "text-luxury-text-muted hover:text-luxury-text"}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {/* Filter: Gender */}
          <div className="space-y-2 border-t border-luxury-border/60 pt-4">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-luxury-text">Gender Affinity</h4>
            <div className="flex flex-col space-y-1.5">
              {["", "Men", "Women", "Unisex"].map(gen => (
                <button
                  key={gen}
                  onClick={() => handleFilterChange("gender", gen)}
                  className={`text-left text-sm ${genderFilter === gen ? "text-luxury-gold font-semibold" : "text-luxury-text-muted hover:text-luxury-text"}`}
                >
                  {gen === "" ? "Any Gender" : gen}
                </button>
              ))}
            </div>
          </div>

          {/* Filter: Fragrance Family */}
          <div className="space-y-2 border-t border-luxury-border/60 pt-4">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-luxury-text">Olfactory Family</h4>
            <div className="flex flex-col space-y-1.5">
              <button
                onClick={() => handleFilterChange("family", "")}
                className={`text-left text-sm ${!familyFilter ? "text-luxury-gold font-semibold" : "text-luxury-text-muted hover:text-luxury-text"}`}
              >
                All Families
              </button>
              {families.map(fam => (
                <button
                  key={fam}
                  onClick={() => handleFilterChange("family", fam)}
                  className={`text-left text-sm ${familyFilter === fam ? "text-luxury-gold font-semibold" : "text-luxury-text-muted hover:text-luxury-text"}`}
                >
                  {fam}
                </button>
              ))}
            </div>
          </div>

          {/* Filter: Sillage */}
          <div className="space-y-2 border-t border-luxury-border/60 pt-4">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-luxury-text">Sillage projection</h4>
            <div className="flex flex-col space-y-1.5">
              <button
                onClick={() => handleFilterChange("sillage", "")}
                className={`text-left text-sm ${!sillageFilter ? "text-luxury-gold font-semibold" : "text-luxury-text-muted hover:text-luxury-text"}`}
              >
                Any Projection
              </button>
              {sillages.map(sil => (
                <button
                  key={sil}
                  onClick={() => handleFilterChange("sillage", sil)}
                  className={`text-left text-sm ${sillageFilter === sil ? "text-luxury-gold font-semibold" : "text-luxury-text-muted hover:text-luxury-text"}`}
                >
                  {sil}
                </button>
              ))}
            </div>
          </div>

          {/* Filter: Price Range */}
          <div className="space-y-2 border-t border-luxury-border/60 pt-4">
            <h4 className="text-xs uppercase tracking-widest font-semibold text-luxury-text">Pricing (PKR)</h4>
            <div className="flex flex-col space-y-1.5">
              {[
                { label: "All Pricing", val: "" },
                { label: "Under 10,000", val: "0-10000" },
                { label: "10,000 - 20,000", val: "10000-20000" },
                { label: "Above 20,000", val: "20000-999999" }
              ].map(pr => (
                <button
                  key={pr.label}
                  onClick={() => handleFilterChange("price", pr.val)}
                  className={`text-left text-sm ${priceFilter === pr.val ? "text-luxury-gold font-semibold" : "text-luxury-text-muted hover:text-luxury-text"}`}
                >
                  {pr.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* PRODUCTS GRID */}
        <div className="flex-grow">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredProducts.map(product => (
                <div key={product.id} className="group border border-luxury-border/60 bg-white p-4 relative luxury-shadow luxury-shadow-hover transition-all flex flex-col justify-between">
                  {/* Heart Toggle */}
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