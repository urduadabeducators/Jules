import React from "react";
import { X, ShoppingBag } from "lucide-react";
import { useCompare } from "../context/ComparisonContext";
import { useCart } from "../context/CartContext";

export default function ComparisonDrawer() {
  const { comparedProducts, removeFromCompare, clearCompare, isOpen, setIsOpen } = useCompare();
  const { addToCart } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 bg-white border-t border-luxury-border shadow-2xl transition-all duration-300 max-h-[85vh] md:max-h-[50vh] overflow-y-auto">
      {/* Header bar */}
      <div className="bg-luxury-surface px-4 py-3 border-b border-luxury-border flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-serif font-semibold text-luxury-text tracking-wide">
            Product Comparison ({comparedProducts.length}/3)
          </h3>
          {comparedProducts.length > 0 && (
            <button
              onClick={clearCompare}
              className="text-xs text-luxury-gold hover:underline font-medium"
            >
              Clear All
            </button>
          )}
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-luxury-text hover:text-luxury-gold p-1"
          aria-label="Close comparison drawer"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main Grid Content */}
      <div className="p-6 max-w-7xl mx-auto">
        {comparedProducts.length === 0 ? (
          <div className="text-center py-10 font-sans">
            <p className="text-sm text-luxury-text-muted">No exclusive Veldet scents are selected for comparison.</p>
            <p className="text-xs text-luxury-text-muted mt-1">Visit our Collections to select up to 3 signature formulations.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-luxury-border">
            {comparedProducts.map((product, idx) => (
              <div key={product.id} className={`pt-4 md:pt-0 ${idx > 0 ? "md:pl-6" : ""}`}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex gap-3">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-12 h-16 object-cover bg-luxury-surface"
                    />
                    <div>
                      <h4 className="text-sm font-sans font-semibold text-luxury-text">{product.name}</h4>
                      <p className="text-xs font-serif text-luxury-gold">PKR {product.price.toLocaleString()}</p>
                      <p className="text-[10px] text-luxury-text-muted uppercase tracking-wider">{product.sku}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFromCompare(product.id)}
                    className="text-luxury-text-muted hover:text-red-600 p-1"
                    aria-label={`Remove ${product.name} from compare`}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-2.5 text-xs font-sans mt-4 border-t border-luxury-border/50 pt-3">
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-medium col-span-1">Family:</span>
                    <span className="text-luxury-text col-span-2 font-medium">{product.family}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-medium col-span-1">Volume:</span>
                    <span className="text-luxury-text col-span-2">{product.volume}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-medium col-span-1">Longevity:</span>
                    <span className="text-luxury-text col-span-2">{product.longevity}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-medium col-span-1">Sillage:</span>
                    <span className="text-luxury-text col-span-2">{product.sillage}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-medium col-span-1">Top Notes:</span>
                    <span className="text-luxury-text col-span-2 text-[11px] leading-snug">
                      {product.topNotes.join(", ")}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-medium col-span-1">Base Notes:</span>
                    <span className="text-luxury-text col-span-2 text-[11px] leading-snug">
                      {product.baseNotes.join(", ")}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-medium col-span-1">Rating:</span>
                    <span className="text-luxury-gold font-bold col-span-2">★ {product.rating}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    addToCart(product, 1);
                    setIsOpen(false);
                  }}
                  disabled={!product.inStock}
                  className="w-full mt-5 bg-luxury-text hover:bg-luxury-gold text-white py-2 text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  <ShoppingBag size={14} />
                  {product.inStock ? "Add to Cart" : "Out of Stock"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}