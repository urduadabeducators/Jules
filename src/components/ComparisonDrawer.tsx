import React from "react";
import { X, ShoppingBag } from "lucide-react";
import { useCompare } from "../context/ComparisonContext";
import { useCart } from "../context/CartContext";

export default function ComparisonDrawer() {
  const { comparedProducts, removeFromCompare, clearCompare, isOpen, setIsOpen } = useCompare();
  const { addToCart } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 bg-[#151922] border-t border-industrial-border shadow-2xl transition-all duration-300 max-h-[85vh] md:max-h-[50vh] overflow-y-auto text-white">
      {/* Header bar */}
      <div className="bg-[#0F141C] px-4 py-3 border-b border-industrial-border flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <h3 className="text-base font-serif font-extrabold uppercase text-white tracking-wide">
            Cable Specifications Comparison ({comparedProducts.length}/3)
          </h3>
          {comparedProducts.length > 0 && (
            <button
              onClick={clearCompare}
              className="text-xs text-industrial-red hover:underline font-bold"
            >
              Clear All
            </button>
          )}
        </div>
        <button
          onClick={() => setIsOpen(false)}
          className="text-white hover:text-industrial-red p-1"
          aria-label="Close comparison drawer"
        >
          <X size={20} />
        </button>
      </div>

      {/* Main Grid Content */}
      <div className="p-6 max-w-7xl mx-auto">
        {comparedProducts.length === 0 ? (
          <div className="text-center py-10 font-sans">
            <p className="text-sm text-luxury-text-muted">No premium cables are selected for specifications comparison.</p>
            <p className="text-xs text-luxury-text-muted mt-1">Visit our Catalog to select up to 3 cable products.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-industrial-border">
            {comparedProducts.map((product, idx) => (
              <div key={product.id} className={`pt-4 md:pt-0 ${idx > 0 ? "md:pl-6" : ""}`}>
                <div className="flex justify-between items-start mb-3">
                  <div className="flex gap-3">
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-12 h-12 object-cover bg-black border border-industrial-border rounded"
                    />
                    <div>
                      <h4 className="text-sm font-sans font-extrabold text-white">{product.name}</h4>
                      <p className="text-xs font-sans font-bold text-industrial-red">PKR {product.price.toLocaleString()}</p>
                      <p className="text-[10px] text-luxury-text-muted uppercase tracking-wider">{product.sku}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFromCompare(product.id)}
                    className="text-luxury-text-muted hover:text-industrial-red p-1 transition-colors"
                    aria-label={`Remove ${product.name} from compare`}
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="space-y-2.5 text-xs font-sans mt-4 border-t border-industrial-border pt-3">
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-bold col-span-1">Voltage:</span>
                    <span className="text-white col-span-2 font-bold">{product.family}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-bold col-span-1">Area:</span>
                    <span className="text-white col-span-2">{product.volume}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-bold col-span-1">Core Count:</span>
                    <span className="text-white col-span-2">{product.gender}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-bold col-span-1">Lifespan:</span>
                    <span className="text-white col-span-2">{product.longevity}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-bold col-span-1">Standards:</span>
                    <span className="text-white col-span-2">{product.sillage}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-bold col-span-1">Key Specs:</span>
                    <span className="text-white col-span-2 text-[11px] leading-snug">
                      {product.topNotes.join(", ")}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    <span className="text-luxury-text-muted font-bold col-span-1">Certifications:</span>
                    <span className="text-white col-span-2 text-[11px] leading-snug">
                      {product.heartNotes.join(", ")}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    addToCart(product, 1);
                    setIsOpen(false);
                  }}
                  disabled={!product.inStock}
                  className="w-full mt-5 bg-industrial-red hover:bg-industrial-red-hover text-white py-2.5 text-xs uppercase tracking-widest font-extrabold flex items-center justify-center gap-2 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed rounded"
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