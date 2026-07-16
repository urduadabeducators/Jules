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
          const history = JSON.parse(localStorage.getItem("veldet_recently_viewed") || "[]");
          if (!history.includes(fetchedProduct.slug)) {
            const updatedHistory = [fetchedProduct.slug, ...history].slice(0, 5);
            localStorage.setItem("veldet_recently_viewed", JSON.stringify(updatedHistory));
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
      <div className="max-w-7xl mx-auto px-4 py-20 text-center font-sans">
        <h2 className="text-2xl font-serif text-luxury-text mb-4">Formulation not found</h2>
        <button
          onClick={() => navigate("/collections")}
          className="bg-luxury-gold text-white px-6 py-2.5 text-xs uppercase tracking-widest font-semibold"
        >
          View All Formulations
        </button>
      </div>
    );
  }

  // Scent Zoom Interaction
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
      "name": "Veldet"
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans space-y-16">
      <SEO
        title={`${product.name} - Extrait de Parfum`}
        description={`${product.name} is a majestic premium extraction designed by House of Veldet. Scent notes: ${product.topNotes.join(", ")}.`}
        jsonLd={productSchema}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Column: Premium Gallery with Interactive Hover Zoom */}
        <div className="space-y-4">
          <div
            className="relative h-[550px] border border-luxury-border bg-white overflow-hidden cursor-crosshair group"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            <img
              src={product.images[activeImageIdx]}
              alt={product.name}
              className="w-full h-full object-cover transition-opacity duration-300"
            />
            {/* Scent Zoom Overlay panel */}
            <div
              className="absolute inset-0 z-10 pointer-events-none bg-no-repeat bg-cover transition-opacity duration-150"
              style={{
                ...zoomStyle,
                backgroundImage: `url(${product.images[activeImageIdx]})`,
                backgroundSize: "200%"
              }}
            />
          </div>

          {/* Thumbnails */}
          <div className="grid grid-cols-4 gap-3">
            {product.images.map((img, index) => (
              <button
                key={index}
                onClick={() => setActiveImageIdx(index)}
                className={`h-24 border overflow-hidden bg-white ${
                  activeImageIdx === index ? "border-luxury-gold" : "border-luxury-border/60 hover:border-luxury-gold"
                }`}
              >
                <img src={img} alt={`View ${index}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Scent Details & Ordering */}
        <div className="space-y-6">
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-widest text-luxury-gold font-bold">
              {product.family} Olfactory Dynasty
            </span>
            <h1 className="text-4xl font-serif text-luxury-text font-bold">{product.name}</h1>
            <p className="text-xs text-luxury-text-muted">SKU: {product.sku} • Scent Concentration: Extrait de Parfum</p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-2">
            <div className="flex text-luxury-gold">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  size={16}
                  fill={idx < Math.round(product.rating) ? "currentColor" : "none"}
                />
              ))}
            </div>
            <span className="text-xs text-luxury-text-muted">({product.reviews.length} clients reviewed)</span>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-3">
            {product.salePrice ? (
              <>
                <span className="text-3xl font-sans font-bold text-luxury-gold">PKR {product.salePrice.toLocaleString()}</span>
                <span className="text-sm line-through text-luxury-text-muted">PKR {product.price.toLocaleString()}</span>
              </>
            ) : (
              <span className="text-3xl font-sans font-bold text-luxury-text">PKR {product.price.toLocaleString()}</span>
            )}
          </div>

          {/* Scent brief */}
          <p className="text-sm text-luxury-text-muted leading-relaxed border-y border-luxury-border/50 py-4">
            {product.description}
          </p>

          {/* Volume selectors */}
          <div className="space-y-2">
            <span className="text-xs uppercase tracking-widest text-luxury-text font-semibold">Select Volume</span>
            <div className="flex gap-3">
              {[product.volume, "50ml Sample (Reserve)"].map(vol => (
                <button
                  key={vol}
                  onClick={() => setSelectedVolume(vol)}
                  className={`text-xs px-4 py-2 border uppercase tracking-wider font-semibold transition-colors ${
                    selectedVolume === vol ? "bg-luxury-text text-white border-luxury-text" : "border-luxury-border text-luxury-text hover:bg-luxury-surface"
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
                className="flex-grow bg-luxury-text hover:bg-luxury-gold text-white py-4 text-xs uppercase tracking-widest font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                {product.inStock ? "Add to Cart" : "Out of Stock"}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={!product.inStock}
                className="flex-grow bg-luxury-gold hover:bg-luxury-gold-hover text-white py-4 text-xs uppercase tracking-widest font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              >
                Buy Now
              </button>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => toggleWishlist(product)}
                className="text-xs text-luxury-text hover:text-luxury-gold flex items-center gap-1.5 font-semibold"
              >
                <Heart size={16} fill={isInWishlist(product.id) ? "red" : "none"} className={isInWishlist(product.id) ? "text-red" : ""} />
                {isInWishlist(product.id) ? "In Wishlist" : "Add to Client Wishlist"}
              </button>
              <button
                onClick={() => addToCompare(product)}
                className="text-xs text-luxury-text hover:text-luxury-gold flex items-center gap-1.5 font-semibold"
              >
                <GitCompare size={16} />
                {isInCompare(product.id) ? "Added to Comparison" : "Compare Formulation"}
              </button>
            </div>
          </div>

          {/* Scent characteristics */}
          <div className="border-t border-luxury-border/60 pt-6 space-y-4">
            <h3 className="text-xs uppercase tracking-widest text-luxury-text font-bold">Olfactory Architecture</h3>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-luxury-surface p-3 border border-luxury-border/40">
                <span className="block text-luxury-text-muted font-medium mb-1">Longevity Affinity</span>
                <span className="text-luxury-text font-semibold">{product.longevity}</span>
              </div>
              <div className="bg-luxury-surface p-3 border border-luxury-border/40">
                <span className="block text-luxury-text-muted font-medium mb-1">Sillage projection</span>
                <span className="text-luxury-text font-semibold">{product.sillage}</span>
              </div>
              <div className="bg-luxury-surface p-3 border border-luxury-border/40">
                <span className="block text-luxury-text-muted font-medium mb-1">Season Affinity</span>
                <span className="text-luxury-text font-semibold">{product.season.join(", ")}</span>
              </div>
              <div className="bg-luxury-surface p-3 border border-luxury-border/40">
                <span className="block text-luxury-text-muted font-medium mb-1">Occasion</span>
                <span className="text-luxury-text font-semibold">{product.occasion.join(", ")}</span>
              </div>
            </div>
          </div>

          {/* Fragrance Notes Pyramid */}
          <div className="bg-luxury-surface p-5 border border-luxury-border space-y-3">
            <h3 className="text-xs uppercase tracking-widest text-luxury-text font-bold">Olfactory Pyramid</h3>
            <div className="space-y-2">
              <p className="text-xs">
                <strong className="text-luxury-gold uppercase tracking-wider font-semibold">Top Notes:</strong>{" "}
                <span className="text-luxury-text-muted">{product.topNotes.join(" • ")}</span>
              </p>
              <p className="text-xs">
                <strong className="text-luxury-gold uppercase tracking-wider font-semibold">Heart Notes:</strong>{" "}
                <span className="text-luxury-text-muted">{product.heartNotes.join(" • ")}</span>
              </p>
              <p className="text-xs">
                <strong className="text-luxury-gold uppercase tracking-wider font-semibold">Base Notes:</strong>{" "}
                <span className="text-luxury-text-muted">{product.baseNotes.join(" • ")}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Guarantees */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-luxury-surface border border-luxury-border p-6 text-center text-xs">
        <div className="flex items-center justify-center gap-2">
          <ShieldCheck size={18} className="text-luxury-gold" />
          <span>Authenticity Wax Sealed & Certified</span>
        </div>
        <div className="flex items-center justify-center gap-2 border-y md:border-y-0 md:border-x border-luxury-border py-3 md:py-0">
          <Truck size={18} className="text-luxury-gold" />
          <span>Complimentary Secured Pakistan-Wide Shipping</span>
        </div>
        <div className="flex items-center justify-center gap-2">
          <RotateCcw size={18} className="text-luxury-gold" />
          <span>7-Day Sealed Exchanges Granted</span>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="space-y-6 pt-10 border-t border-luxury-border/60">
          <h2 className="text-2xl font-serif text-luxury-text">Related Scent Profiles</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {related.map(p => (
              <div
                key={p.id}
                onClick={() => navigate(`/product/${p.slug}`)}
                className="cursor-pointer group space-y-3"
              >
                <div className="h-64 overflow-hidden bg-luxury-surface border border-luxury-border/60">
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" />
                </div>
                <div className="text-center">
                  <h4 className="text-sm font-sans font-semibold text-luxury-text group-hover:text-luxury-gold">{p.name}</h4>
                  <p className="text-xs text-luxury-gold font-medium">PKR {p.price.toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="space-y-8 pt-10 border-t border-luxury-border/60">
        <h2 className="text-2xl font-serif text-luxury-text">Client Reviews ({product.reviews.length})</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            {product.reviews.length > 0 ? (
              product.reviews.map(rev => (
                <div key={rev.id} className="border border-luxury-border p-5 bg-white space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex text-luxury-gold mb-1">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} size={12} fill="currentColor" />
                        ))}
                      </div>
                      <span className="text-xs font-semibold text-luxury-text font-sans">{rev.author}</span>
                      <span className="text-[10px] text-luxury-text-muted block">{rev.date}</span>
                    </div>
                    {rev.verified && (
                      <span className="text-[9px] uppercase tracking-wider text-green-700 bg-green-50 px-2 py-0.5 font-bold border border-green-200">
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-luxury-text-muted leading-relaxed font-sans">"{rev.comment}"</p>
                  {rev.photoUrl && (
                    <img src={rev.photoUrl} alt="Review snapshot" className="w-16 h-16 object-cover border border-luxury-border" />
                  )}
                </div>
              ))
            ) : (
              <p className="text-xs text-luxury-text-muted">Be the first to leave a verified review.</p>
            )}
          </div>

          <div className="border border-luxury-border p-6 bg-luxury-surface space-y-4">
            <h3 className="text-sm uppercase tracking-widest text-luxury-text font-bold">Write a Scent Review</h3>
            {reviewSubmitted ? (
              <div className="bg-green-50 border border-green-200 p-4 text-xs text-green-800 rounded font-semibold flex items-center gap-2">
                <Check size={16} />
                Thank you! Your verified review has been submitted for validation.
              </div>
            ) : (
              <form onSubmit={handleAddReview} className="space-y-3 text-xs">
                <div>
                  <label className="block text-luxury-text-muted font-medium mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={newReviewAuthor}
                    onChange={(e) => setNewReviewAuthor(e.target.value)}
                    className="w-full bg-white border border-luxury-border p-2.5 focus:outline-none focus:border-luxury-gold"
                    placeholder="e.g. Ahmad Raza"
                  />
                </div>
                <div>
                  <label className="block text-luxury-text-muted font-medium mb-1">Rating</label>
                  <select
                    value={newReviewRating}
                    onChange={(e) => setNewReviewRating(Number(e.target.value))}
                    className="w-full bg-white border border-luxury-border p-2.5 focus:outline-none focus:border-luxury-gold font-sans"
                  >
                    <option value={5}>5 Stars - Perfection</option>
                    <option value={4}>4 Stars - Splendid Sillage</option>
                    <option value={3}>3 Stars - Fair</option>
                    <option value={2}>2 Stars - Weak</option>
                    <option value={1}>1 Star - Dissatisfied</option>
                  </select>
                </div>
                <div>
                  <label className="block text-luxury-text-muted font-medium mb-1">Photo URL (Optional)</label>
                  <input
                    type="text"
                    value={newReviewPhoto}
                    onChange={(e) => setNewReviewPhoto(e.target.value)}
                    className="w-full bg-white border border-luxury-border p-2.5 focus:outline-none focus:border-luxury-gold"
                    placeholder="Provide image link"
                  />
                </div>
                <div>
                  <label className="block text-luxury-text-muted font-medium mb-1">Commentary</label>
                  <textarea
                    rows={4}
                    required
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    className="w-full bg-white border border-luxury-border p-2.5 focus:outline-none focus:border-luxury-gold"
                    placeholder="Describe sillage, longevity, compliment factors..."
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="bg-luxury-text hover:bg-luxury-gold text-white text-xs uppercase tracking-widest font-semibold py-3 px-6 transition-colors"
                >
                  Submit Review
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}