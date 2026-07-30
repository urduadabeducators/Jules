import React from "react";
import { useNavigate, Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import EmptyState from "../components/EmptyState";

export default function Wishlist() {
  const navigate = useNavigate();
  const { wishlist, toggleWishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (wishlist.length === 0) {
    return (
      <EmptyState
        title="Your Wishlist is Empty"
        description="Save your required industrial and residential copper cables here to review specs before checkout."
        actionText="Browse Cable Catalog"
        actionLink="/collections/products"
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-white bg-industrial-dark min-h-screen">
      <div className="border-b border-industrial-border pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-extrabold uppercase tracking-tight">Saved Cable Segments</h1>
          <p className="text-xs text-luxury-text-muted mt-1">Your curated selection of 99.99% pure copper Nishan cable products.</p>
        </div>
        <button
          onClick={clearWishlist}
          className="text-xs uppercase tracking-widest text-industrial-red hover:underline font-extrabold"
        >
          Clear Saved List
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {wishlist.map(product => (
          <div key={product.id} className="group border border-industrial-border bg-[#151922] p-5 relative flex flex-col justify-between rounded-xl hover:border-industrial-red/50 transition-all">
            <button
              onClick={() => toggleWishlist(product)}
              className="absolute top-6 right-6 z-10 p-2 bg-[#0F141C] border border-industrial-border rounded text-industrial-red hover:text-white transition-colors"
              aria-label="Remove from wishlist"
            >
              <Heart size={16} fill="currentColor" />
            </button>

            <div onClick={() => navigate(`/product/${product.slug}`)} className="cursor-pointer space-y-4">
              <div className="h-64 overflow-hidden relative bg-[#0F141C] rounded border border-industrial-border">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] text-industrial-red uppercase tracking-widest font-extrabold">{product.family} • {product.volume}</p>
                <h3 className="text-base font-sans font-extrabold text-white truncate">{product.name}</h3>
                <span className="text-sm font-sans font-bold text-white font-mono">PKR {product.price.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-6 pt-3 border-t border-industrial-border/60">
              <button
                onClick={() => addToCart(product, 1)}
                disabled={!product.inStock}
                className="w-full bg-industrial-red hover:bg-industrial-red-hover text-white py-3 text-xs uppercase tracking-widest font-extrabold transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed rounded"
              >
                {product.inStock ? "Add to Cart" : "Out of Stock"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}