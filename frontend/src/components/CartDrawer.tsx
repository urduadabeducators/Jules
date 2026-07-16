import React, { useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function CartDrawer() {
  const navigate = useNavigate();
  const {
    cartItems,
    isCartDrawerOpen,
    setCartDrawerOpen,
    updateQuantity,
    removeFromCart,
    subtotal,
    shippingFee,
    total
  } = useCart();

  const drawerRef = useRef<HTMLDivElement>(null);

  // Close drawer on pressing Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setCartDrawerOpen(false);
      }
    };
    if (isCartDrawerOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartDrawerOpen, setCartDrawerOpen]);

  // Handle click outside drawer to close
  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
      setCartDrawerOpen(false);
    }
  };

  const handleCheckoutClick = () => {
    setCartDrawerOpen(false);
    navigate("/checkout");
  };

  const handleViewCartClick = () => {
    setCartDrawerOpen(false);
    navigate("/cart");
  };

  return (
    <AnimatePresence>
      {isCartDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={handleOverlayClick}
          className="fixed inset-0 z-[100] bg-black/75 backdrop-blur-sm flex justify-end"
        >
          <motion.div
            ref={drawerRef}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.35, ease: "easeOut" }}
            className="w-full max-w-md h-full bg-[#0C0C0E] border-l border-luxury-border flex flex-col justify-between shadow-2xl relative"
          >
            {/* Header */}
            <div className="p-6 border-b border-luxury-border flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={20} className="text-luxury-gold" />
                <h2 className="text-lg font-serif font-bold text-white uppercase tracking-wider">
                  Maison Cart
                </h2>
                {cartItems.length > 0 && (
                  <span className="bg-[#1F1F23] border border-luxury-border text-luxury-gold text-[10px] px-2 py-0.5 rounded-full font-sans font-bold">
                    {cartItems.reduce((acc, item) => acc + item.quantity, 0)}
                  </span>
                )}
              </div>
              <button
                onClick={() => setCartDrawerOpen(false)}
                className="p-2 text-luxury-text-muted hover:text-white transition-colors"
                aria-label="Close cart drawer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Cart Items Area */}
            <div className="flex-grow overflow-y-auto p-6 space-y-5">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                  <div className="p-4 rounded-full bg-[#121214] border border-luxury-border">
                    <ShoppingBag size={36} className="text-luxury-text-muted" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-white uppercase tracking-wider">
                      Your Cart is Empty
                    </p>
                    <p className="text-xs text-luxury-text-muted max-w-xs leading-relaxed">
                      Select from our collection of high-concentration extraits and find your magnificent signature.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate("/collections/products");
                    }}
                    className="mt-2 bg-[#121214] border border-luxury-border hover:border-luxury-gold text-luxury-gold px-5 py-2.5 text-[10px] uppercase tracking-widest font-bold transition-all"
                  >
                    Explore Formulary
                  </button>
                </div>
              ) : (
                cartItems.map((item, idx) => {
                  const finalPrice = item.product.salePrice || item.product.price;
                  return (
                    <div
                      key={`${item.product.id}-${item.selectedVolume}-${idx}`}
                      className="flex items-center gap-4 bg-[#121214] border border-luxury-border p-4 rounded-lg relative group transition-colors hover:border-[#2A2A30]"
                    >
                      {/* Product Image */}
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-16 h-20 object-cover bg-black border border-luxury-border/60 rounded"
                      />

                      {/* Product Details */}
                      <div className="flex-grow min-w-0">
                        <h4 className="text-xs font-sans font-semibold text-white truncate pr-6">
                          {item.product.name}
                        </h4>
                        <p className="text-[10px] text-luxury-text-muted uppercase tracking-wider mt-0.5">
                          {item.selectedVolume} • {item.product.family}
                        </p>
                        <p className="text-xs font-sans font-bold text-luxury-gold mt-1.5">
                          PKR {finalPrice.toLocaleString()}
                        </p>

                        {/* Quantity Controls */}
                        <div className="flex items-center mt-3 border border-luxury-border bg-black w-fit rounded overflow-hidden">
                          <button
                            onClick={() =>
                              updateQuantity(item.product.id, item.selectedVolume, item.quantity - 1)
                            }
                            className="px-2 py-1 text-luxury-text-muted hover:text-luxury-gold transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={10} />
                          </button>
                          <span className="px-3.5 text-[11px] font-sans text-white font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.product.id, item.selectedVolume, item.quantity + 1)
                            }
                            className="px-2 py-1 text-luxury-text-muted hover:text-luxury-gold transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus size={10} />
                          </button>
                        </div>
                      </div>

                      {/* Delete Button */}
                      <button
                        onClick={() => removeFromCart(item.product.id, item.selectedVolume)}
                        className="absolute top-4 right-4 text-luxury-text-muted hover:text-red-500 transition-colors"
                        aria-label="Remove item"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Summary & Action buttons */}
            {cartItems.length > 0 && (
              <div className="p-6 bg-[#111113] border-t border-luxury-border space-y-4">
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-luxury-text-muted">
                    <span>Subtotal</span>
                    <span className="text-white">PKR {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-luxury-text-muted">
                    <span>Nationwide Express Delivery</span>
                    <span className="text-white font-medium">
                      {shippingFee === 0 ? "Complimentary" : `PKR ${shippingFee}`}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-white pt-2.5 border-t border-luxury-border">
                    <span>Estimated Total</span>
                    <span className="text-base text-luxury-gold">PKR {total.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-2">
                  <button
                    onClick={handleCheckoutClick}
                    className="w-full bg-luxury-gold hover:bg-luxury-gold-hover text-black py-3.5 text-[11px] uppercase tracking-widest font-extrabold transition-all shadow-lg shadow-luxury-gold/10"
                  >
                    Proceed to Checkout
                  </button>
                  <button
                    onClick={handleViewCartClick}
                    className="w-full bg-transparent border border-luxury-border hover:border-luxury-gold text-white py-3.5 text-[11px] uppercase tracking-widest font-bold transition-all"
                  >
                    View Scent Cart
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}