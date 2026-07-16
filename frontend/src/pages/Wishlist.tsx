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
        description="Save your ultimate signature formulations and extraits to review them here anytime."
        actionText="Browse the Collections"
        actionLink="/collections"
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      <div className="border-b border-luxury-border pb-6 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif text-luxury-text font-bold">Client Wishlist</h1>
          <p className="text-sm text-luxury-text-muted mt-1">Your curated selection of House of Veldet formulations.</p>
        </div>
        <button
          onClick={clearWishlist}
          className="text-xs uppercase tracking-widest text-red-600 hover:underline font-semibold"
        >
          Clear Curations
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {wishlist.map(product => (
          <div key={product.id} className="group border border-luxury-border bg-white p-4 relative flex flex-col justify-between">
            <button
              onClick={() => toggleWishlist(product)}
              className="absolute top-6 right-6 z-10 p-2 bg-white/80 backdrop-blur-md rounded-full text-red-600 hover:text-luxury-text transition-colors shadow-sm"
              aria-label="Remove from wishlist"
            >
              <Heart size={18} fill="currentColor" />
            </button>

            <div onClick={() => navigate(`/product/${product.slug}`)} className="cursor-pointer space-y-4">
              <div className="h-80 overflow-hidden relative bg-luxury-surface">
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="text-center space-y-1">
                <p className="text-xs text-luxury-text-muted uppercase tracking-wider">{product.family} • {product.volume}</p>
                <h3 className="text-base font-sans font-semibold text-luxury-text truncate">{product.name}</h3>
                <span className="text-sm font-sans font-bold text-luxury-text">PKR {product.price.toLocaleString()}</span>
              </div>
            </div>

            <div className="mt-6 pt-2 border-t border-luxury-border/30">
              <button
                onClick={() => addToCart(product, 1)}
                disabled={!product.inStock}
                className="w-full bg-luxury-text hover:bg-luxury-gold text-white py-3 text-xs uppercase tracking-widest font-semibold transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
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