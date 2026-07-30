import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Heart, Star, ShieldCheck, Truck, RotateCcw, GitCompare, Check } from "lucide-react";
import { api, Product, Review } from "../services/api";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useCompare } from "../context/ComparisonContext";
import { ProductDetailsSkeleton } from "../components/SkeletonLoader";
import SEO from "../components/SEO";

export default function ProductDetails() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { addToCompare, isInCompare } = useCompare();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVolume, setSelectedVolume] = useState("");
  const [zoomStyle, setZoomStyle] = useState({ display: "none", backgroundPosition: "0% 0%" });

  // Reviews submission state
  const [newReviewAuthor, setNewReviewAuthor] = useState("");
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState("");
  const [newReviewPhoto, setNewReviewPhoto] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api.getProductBySlug(slug)
      .then(fetchedProduct => {
        if (fetchedProduct) {
          setProduct(fetchedProduct);
          setSelectedVolume(fetchedProduct.volume);
          setActiveImageIdx(0);

          // Track recently viewed
          const history = JSON.parse(localStorage.getItem("nishancables_recently_viewed") || "[]");
          if (!history.includes(fetchedProduct.slug)) {
            const updatedHistory = [fetchedProduct.slug, ...history].slice(0, 5);
            localStorage.setItem("nishancables_recently_viewed", JSON.stringify(updatedHistory));
          }

          // Fetch related
          api.getProducts().then(allProducts => {
            const matches = allProducts.filter(p => p.id !== fetchedProduct.id && p.family === fetchedProduct.family);
            setRelated(matches.slice(0, 3));
          });
        } else {
          setProduct(null);
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <ProductDetailsSkeleton />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center font-sans text-white bg-industrial-dark min-h-screen">
        <h2 className="text-2xl font-serif text-white mb-4 uppercase tracking-tight font-extrabold">Specification not found</h2>
        <button
          onClick={() => navigate("/collections/products")}
          className="bg-industrial-red text-white px-8 py-4 text-xs uppercase tracking-widest font-extrabold rounded"
        >
          View All Cables
        </button>
      </div>
    );
  }

  // Interactive Hover Zoom
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      display: "block",
      backgroundPosition: `${x}% ${y}%`
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({ display: "none", backgroundPosition: "0% 0%" });
  };

  const handleBuyNow = () => {
    addToCart(product, 1, selectedVolume);
    navigate("/cart");
  };

  const handleAddReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (newReviewAuthor.trim() && newReviewComment.trim()) {
      const added: Review = {
        id: Date.now(),
        author: newReviewAuthor,
        rating: newReviewRating,
        comment: newReviewComment,
        date: new Date().toISOString().split("T")[0],
        photoUrl: newReviewPhoto || undefined,
        verified: true
      };
      if (product) {
        product.reviews = [added, ...product.reviews];
      }
      setReviewSubmitted(true);
      setNewReviewAuthor("");
      setNewReviewComment("");
      setNewReviewPhoto("");
    }
  };

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "image": product.images,
    "description": product.description,
    "sku": product.sku,
    "brand": {
      "@type": "Brand",
      "name": "Nishan Cables"
    },
    "offers": {
      "@type": "Offer",
      "url": window.location.href,
      "priceCurrency": "PKR",
      "price": product.salePrice || product.price,
      "itemCondition": "https://schema.org/NewCondition",
      "availability": product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans space-y-16 text-white bg-industrial-dark min-h-screen">
      <SEO
        title={`${product.name} - Technical Specifications`}
        description={`${product.name} is a majestic premium electrical cable designed by Nishan Cables Industries. Technical attributes: ${product.topNotes.join(", ")}.`}
        jsonLd={productSchema}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Column: Gallery */}
        <div className="space-y-4">
          <div
            className="relative h-[500px] border border-industrial-border bg-black overflow-hidden cursor-crosshair group rounded-xl"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <img
              src={product.images[activeImageIdx]}
              alt={product.name}
              className="w-full h-full object-cover transition-opacity duration-300 opacity-80"
            />
            {/* Zoom Overlay */}
            <div
              className="absolute inset-0 z-10 pointer-events-none bg-no-repeat bg-cover transition-opacity duration-150"
              style={{
                ...zoomStyle,
                backgroundImage: `url(${product.images[activeImageIdx]})`,
                backgroundSize: "200%"
              }}
            />
            {/* Stock Count notification badge */}
            <div className="absolute bottom-4 left-4 right-4 bg-black/80 border border-industrial-border text-center py-2 text-[10px] rounded font-extrabold text-industrial-red animate-pulse">
              ⚠️ ONLY {product.stockCount} PIECES LEFT IN STOCK!
            </div>
          </div>

          {/* Thumbnails */}
          <div className="grid grid-cols-4 gap-3">
            {product.images.map((img, index) => (
              <button
                key={index}
                onClick={() => setActiveImageIdx(index)}
                className={`h-20 border-2 overflow-hidden bg-black rounded-lg ${
                  activeImageIdx === index ? "border-industrial-red" : "border-industrial-border hover:border-industrial-red/50"
                }`}
              >
                <img src={img} alt={`View ${index}`} className="w-full h-full object-cover opacity-80" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Spec Details */}
        <div className="space-y-6">
          <div className="space-y-1">
            <span className="text-[10px] uppercase tracking-[0.25em] text-industrial-red font-extrabold">
              {product.family} Category Portfolio
            </span>
            <h1 className="text-3xl font-serif text-white font-extrabold uppercase tracking-tight">{product.name}</h1>
            <p className="text-xs text-luxury-text-muted">SKU: {product.sku} • Quality Grade: 99.99% Electrolytic Copper</p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex text-amber-400">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  size={16}
                  fill={idx < Math.round(product.rating) ? "currentColor" : "none"}
                />
              ))}
            </div>
            <span className="text-xs text-luxury-text-muted">({product.reviews.length} partner engineers reviewed)</span>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3">
            {product.salePrice ? (
              <>
                <span className="text-2xl font-sans font-extrabold text-white font-mono">PKR {product.salePrice.toLocaleString()}</span>
                <span className="text-xs line-through text-luxury-text-muted font-mono">PKR {product.price.toLocaleString()}</span>
              </>
            ) : (
              <span className="text-2xl font-sans font-extrabold text-white font-mono">PKR {product.price.toLocaleString()}</span>
            )}
          </div>

          {/* Spec brief */}
          <p className="text-xs text-luxury-text-muted leading-relaxed border-y border-industrial-border py-4 font-semibold">
            {product.description}
          </p>

          {/* Cross Section Area selectors */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase tracking-widest text-white font-extrabold">Cross-Sectional Area ($mm^2$)</span>
            <div className="flex flex-wrap gap-2.5">
              {[product.volume, "1.5 mm² Option", "4.0 mm² Option", "6.0 mm² Option"].map(vol => (
                <button
                  key={vol}
                  onClick={() => setSelectedVolume(vol)}
                  className={`text-[10px] px-4 py-2.5 border uppercase tracking-wider font-extrabold transition-colors rounded ${
                    selectedVolume === vol ? "bg-industrial-red text-white border-industrial-red" : "border-industrial-border text-white hover:bg-black"
                  }`}
                >
                  {vol}
                </button>
              ))}
            </div>
          </div>

          {/* Call to actions */}
          <div className="space-y-3 pt-4">
            <div className="flex gap-4">
              <button
                onClick={() => addToCart(product, 1, selectedVolume)}
                disabled={!product.inStock}
                className="flex-grow bg-industrial-red hover:bg-industrial-red-hover text-white py-4 text-xs uppercase tracking-widest font-extrabold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed rounded shadow-lg shadow-industrial-red/20"
              >
                {product.inStock ? "Add to Cart" : "Out of Stock"}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={!product.inStock}
                className="flex-grow bg-transparent border-2 border-white hover:border-industrial-red hover:text-industrial-red text-white py-4 text-xs uppercase tracking-widest font-extrabold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed rounded"
              >
                Instant Buy
              </button>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => toggleWishlist(product)}
                className="text-xs text-white hover:text-industrial-red flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px]"
              >
                <Heart size={16} fill={isInWishlist(product.id) ? "#E31E24" : "none"} className={isInWishlist(product.id) ? "text-industrial-red" : ""} />
                {isInWishlist(product.id) ? "Saved in List" : "Save Cable Specs"}
              </button>
              <button
                onClick={() => addToCompare(product)}
                className="text-xs text-white hover:text-industrial-red flex items-center gap-1.5 font-bold uppercase tracking-wider text-[10px]"
              >
                <GitCompare size={16} />
                {isInCompare(product.id) ? "In Comparison List" : "Compare Specifications"}
              </button>
            </div>
          </div>

          {/* Cable characteristics */}
          <div className="border-t border-industrial-border pt-6 space-y-4">
            <h3 className="text-xs uppercase tracking-widest text-white font-extrabold">Cable Architecture Specs</h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-[#151922] p-3 border border-industrial-border rounded font-semibold">
                <span className="block text-luxury-text-muted mb-1 text-[10px] uppercase font-bold">Operational Lifespan</span>
                <span className="text-white font-extrabold">{product.longevity}</span>
              </div>
              <div className="bg-[#151922] p-3 border border-industrial-border rounded font-semibold">
                <span className="block text-luxury-text-muted mb-1 text-[10px] uppercase font-bold">Copper Purity Standards</span>
                <span className="text-white font-extrabold">{product.sillage}</span>
              </div>
              <div className="bg-[#151922] p-3 border border-industrial-border rounded font-semibold">
                <span className="block text-luxury-text-muted mb-1 text-[10px] uppercase font-bold">Recommended Environments</span>
                <span className="text-white font-extrabold">{product.season.join(", ")}</span>
              </div>
              <div className="bg-[#151922] p-3 border border-industrial-border rounded font-semibold">
                <span className="block text-luxury-text-muted mb-1 text-[10px] uppercase font-bold">Ideal Applications</span>
                <span className="text-white font-extrabold">{product.occasion.join(", ")}</span>
              </div>
            </div>
          </div>

          {/* Technical Specifications list */}
          <div className="bg-[#151922] p-5 border border-industrial-border space-y-3 rounded-xl">
            <h3 className="text-xs uppercase tracking-widest text-white font-extrabold">Technical Specifications</h3>
            <div className="space-y-2">
              <p className="text-xs">
                <strong className="text-industrial-red uppercase tracking-wider font-extrabold text-[10px]">Key Standard Accords:</strong>{" "}
                <span className="text-luxury-text-muted font-bold">{product.topNotes.join(" • ")}</span>
              </p>
              <p className="text-xs">
                <strong className="text-industrial-red uppercase tracking-wider font-extrabold text-[10px]">Insulation Compounds:</strong>{" "}
                <span className="text-luxury-text-muted font-bold">{product.heartNotes.join(" • ")}</span>
              </p>
              <p className="text-xs">
                <strong className="text-industrial-red uppercase tracking-wider font-extrabold text-[10px]">Conductor Features:</strong>{" "}
                <span className="text-luxury-text-muted font-bold">{product.baseNotes.join(" • ")}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Guarantees */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-[#151922] border border-industrial-border p-6 text-center text-xs rounded-xl shadow-xl">
        <div className="flex items-center justify-center gap-2">
          <ShieldCheck size={18} className="text-industrial-red" />
          <span>Holographic Security Sealed & ISO 9001 Certified</span>
        </div>
        <div className="flex items-center justify-center gap-2 border-y md:border-y-0 md:border-x border-industrial-border py-3 md:py-0">
          <Truck size={18} className="text-industrial-red" />
          <span>Complimentary Secured Pakistan-Wide Logistics</span>
        </div>
        <div className="flex items-center justify-center gap-2">
          <RotateCcw size={18} className="text-industrial-red" />
          <span>7-Day Sealed Exchanges Granted on Full Drums</span>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="space-y-6 pt-10 border-t border-industrial-border">
          <h2 className="text-2xl font-serif text-white font-extrabold uppercase tracking-tight">Related Cable Profiles</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {related.map(p => (
              <div
                key={p.id}
                onClick={() => navigate(`/product/${p.slug}`)}
                className="cursor-pointer group space-y-3 bg-[#151922] border border-industrial-border p-4 rounded-xl hover:border-industrial-red/50 transition-all"
              >
                <div className="h-64 overflow-hidden bg-black border border-industrial-border/60 rounded-lg">
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500 opacity-80" />
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-sans font-extrabold text-white group-hover:text-industrial-red truncate">{p.name}</h4>
                  <p className="text-xs text-industrial-red font-bold font-mono">PKR {p.price.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="space-y-8 pt-10 border-t border-industrial-border">
        <h2 className="text-2xl font-serif text-white uppercase tracking-tight font-extrabold">Verified Engineering Reviews ({product.reviews.length})</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            {product.reviews.length > 0 ? (
              product.reviews.map(rev => (
                <div key={rev.id} className="border border-industrial-border p-5 bg-[#151922] space-y-3 rounded-xl shadow">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex text-amber-400 mb-1">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} size={12} fill="currentColor" />
                        ))}
                      </div>
                      <span className="text-xs font-extrabold text-white uppercase tracking-wider">{rev.author}</span>
                      <span className="text-[10px] text-luxury-text-muted block mt-0.5">{rev.date}</span>
                    </div>
                    {rev.verified && (
                      <span className="text-[9px] uppercase tracking-wider text-emerald-400 bg-emerald-950/20 px-2 py-1 font-bold border border-emerald-500/30 rounded">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-luxury-text-muted leading-relaxed font-semibold">"{rev.comment}"</p>
                  {rev.photoUrl && (
                    <img src={rev.photoUrl} alt="Review snapshot" className="w-16 h-16 object-cover border border-industrial-border rounded-lg" />
                  )}
                </div>
              ))
            ) : (
              <p className="text-xs text-luxury-text-muted font-semibold">Be the first partner engineer to submit a verified spec review.</p>
            )}
          </div>

          <div className="border border-industrial-border p-6 bg-[#151922] space-y-4 rounded-xl shadow-2xl">
            <h3 className="text-xs uppercase tracking-widest text-white font-extrabold">Write an Engineering Review</h3>
            {reviewSubmitted ? (
              <div className="bg-emerald-950/40 border border-emerald-500/30 p-4 text-xs text-emerald-200 rounded font-bold flex items-center gap-2">
                <Check size={16} />
                Thank you! Your verified spec review has been submitted for validation.
              </div>
            ) : (
              <form onSubmit={handleAddReview} className="space-y-3 text-xs">
                <div>
                  <label className="block text-luxury-text-muted font-bold uppercase text-[9px] tracking-wider mb-1">Representative Name</label>
                  <input
                    type="text"
                    required
                    value={newReviewAuthor}
                    onChange={(e) => setNewReviewAuthor(e.target.value)}
                    className="w-full bg-[#0F141C] border border-industrial-border p-2.5 focus:outline-none focus:border-industrial-red text-white rounded"
                    placeholder="e.g. Faisal Mahmood"
                  />
                </div>
                <div>
                  <label className="block text-luxury-text-muted font-bold uppercase text-[9px] tracking-wider mb-1">Rating</label>
                  <select
                    value={newReviewRating}
                    onChange={(e) => setNewReviewRating(Number(e.target.value))}
                    className="w-full bg-[#0F141C] border border-industrial-border p-2.5 focus:outline-none focus:border-industrial-red text-white rounded font-bold"
                  >
                    <option value={5}>5 Stars - Extreme Quality</option>
                    <option value={4}>4 Stars - Optimal Performance</option>
                    <option value={3}>3 Stars - Satisfactory</option>
                    <option value={2}>2 Stars - Suboptimal</option>
                    <option value={1}>1 Star - Flawed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-luxury-text-muted font-bold uppercase text-[9px] tracking-wider mb-1">Photo URL (Optional)</label>
                  <input
                    type="text"
                    value={newReviewPhoto}
                    onChange={(e) => setNewReviewPhoto(e.target.value)}
                    className="w-full bg-[#0F141C] border border-industrial-border p-2.5 focus:outline-none focus:border-industrial-red text-white rounded"
                    placeholder="Provide image link"
                  />
                </div>
                <div>
                  <label className="block text-luxury-text-muted font-bold uppercase text-[9px] tracking-wider mb-1">Commentary / Testing Report</label>
                  <textarea
                    rows={4}
                    required
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    className="w-full bg-[#0F141C] border border-industrial-border p-2.5 focus:outline-none focus:border-industrial-red text-white rounded"
                    placeholder="Describe resistance tests, sheathing quality, flame retardancy, load carrier performance..."
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="bg-industrial-red hover:bg-industrial-red-hover text-white text-xs uppercase tracking-widest font-extrabold py-3 px-6 transition-colors rounded"
                >
                  Submit Spec Review
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}