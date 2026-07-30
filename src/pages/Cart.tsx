import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, Plus, Minus, Tag, ArrowRight, Clock, ShieldCheck, Zap } from "lucide-react";
import { useCart } from "../context/CartContext";
import EmptyState from "../components/EmptyState";

export default function Cart() {
  const navigate = useNavigate();
  const {
    cartItems,
    updateQuantity,
    removeFromCart,
    coupon,
    applyCoupon,
    removeCoupon,
    subtotal,
    discountAmount,
    shippingFee,
    total
  } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [couponError, setCouponError] = useState(false);
  const [couponSuccess, setCouponSuccess] = useState(false);

  // Concurrency stock reservation countdown (10:00 minutes = 600 seconds)
  const [timeLeft, setTimeLeft] = useState(600);

  useEffect(() => {
    if (cartItems.length === 0) return;
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Reset or show warning
          return 600; // Loop or trigger expire
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [cartItems]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  if (cartItems.length === 0) {
    return (
      <EmptyState
        title="Your Cable Cart is Empty"
        description="Browse our catalogue of 99.99% pure copper electrical, solar and industrial power cables to complete your procurement order."
        actionText="Browse Cable Catalog"
        actionLink="/collections/products"
      />
    );
  }

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(false);
    setCouponSuccess(false);
    if (couponCode.trim()) {
      const success = applyCoupon(couponCode);
      if (success) {
        setCouponSuccess(true);
        setCouponCode("");
      } else {
        setCouponError(true);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-white bg-industrial-dark min-h-screen">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-industrial-border pb-6 mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-serif font-extrabold uppercase tracking-tight">Shopping Cart</h1>
          <p className="text-xs text-luxury-text-muted mt-1">Review your selected industrial cable segments before establishing escrow.</p>
        </div>

        {/* Real-time stock reservation lock countdown */}
        <div className="bg-industrial-red/10 border-2 border-industrial-red px-4 py-2.5 rounded-lg flex items-center gap-3 animate-pulse">
          <Clock className="text-industrial-red" size={18} />
          <div>
            <p className="text-[10px] uppercase font-extrabold text-white tracking-wider">CONCURRENCY STOCK RESERVATION LOCK</p>
            <p className="text-xs font-mono font-bold text-industrial-red">
              Items reserved for you: <span className="underline">{formatTime(timeLeft)}</span> minutes
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-6">
          {cartItems.map((item, idx) => {
            const finalPrice = item.product.salePrice || item.product.price;
            return (
              <div
                key={`${item.product.id}-${item.selectedVolume}`}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between border border-industrial-border p-5 bg-[#151922] gap-4 rounded-xl hover:border-industrial-red/40 transition-all"
              >
                {/* Product Detail */}
                <div className="flex gap-4 items-center">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover bg-black border border-industrial-border rounded-lg"
                  />
                  <div>
                    <h3 className="text-base font-sans font-extrabold text-white">{item.product.name}</h3>
                    <p className="text-[11px] text-luxury-text-muted font-bold">Cross Section: {item.selectedVolume} • {item.product.gender}</p>
                    <div className="inline-flex items-center gap-1 bg-[#1F2937]/50 px-2 py-0.5 border border-industrial-border text-[9px] font-bold text-amber-400 uppercase tracking-wider rounded mt-1.5">
                      <ShieldCheck size={9} />
                      99.99% Copper
                    </div>
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center border border-industrial-border bg-[#0F141C] rounded">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.selectedVolume, item.quantity - 1)}
                    className="px-3 py-2 text-white hover:text-industrial-red transition-colors"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="px-3 text-xs font-semibold text-white">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.selectedVolume, item.quantity + 1)}
                    className="px-3 py-2 text-white hover:text-industrial-red transition-colors"
                    aria-label="Increase quantity"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                {/* Subtotal & Delete */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-industrial-border/50">
                  <div className="text-right">
                    <p className="text-[10px] text-luxury-text-muted uppercase font-bold">Subtotal</p>
                    <p className="text-sm font-bold text-white font-mono">PKR {(finalPrice * item.quantity).toLocaleString()}</p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product.id, item.selectedVolume)}
                    className="text-luxury-text-muted hover:text-industrial-red p-2 transition-colors"
                    aria-label="Remove item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Pricing Summary */}
        <div className="bg-[#151922] border border-industrial-border p-6 space-y-6 rounded-xl shadow-2xl">
          <h3 className="text-lg font-serif font-extrabold uppercase tracking-tight pb-3 border-b border-industrial-border">Wholesale Summary</h3>

          <div className="space-y-3.5 text-xs">
            <div className="flex justify-between text-luxury-text-muted font-semibold">
              <span>Wholesale Subtotal</span>
              <span className="font-bold text-white font-mono">PKR {subtotal.toLocaleString()}</span>
            </div>

            {coupon && (
              <div className="flex justify-between text-emerald-400 bg-emerald-950/40 p-2.5 rounded border border-emerald-500/30">
                <span className="flex items-center gap-1 font-bold uppercase tracking-wider text-[10px]">
                  <Tag size={12} /> Code {coupon.code} Applied
                </span>
                <span className="font-extrabold font-mono">- PKR {discountAmount.toLocaleString()}</span>
              </div>
            )}

            <div className="flex justify-between text-luxury-text-muted font-semibold">
              <span>Insured Transit Fee</span>
              <span className="font-bold text-emerald-400 uppercase tracking-wider">
                {shippingFee === 0 ? "COMPLIMENTARY" : `PKR ${shippingFee}`}
              </span>
            </div>

            <div className="flex justify-between text-sm font-bold text-white pt-3 border-t border-industrial-border">
              <span>Estimated Order Total</span>
              <span className="text-base text-industrial-red font-mono font-extrabold">PKR {total.toLocaleString()}</span>
            </div>
          </div>

          {/* Coupon Input Form */}
          {!coupon ? (
            <form onSubmit={handleApplyCoupon} className="pt-2">
              <label className="block text-[10px] uppercase tracking-widest text-luxury-text-muted font-extrabold mb-1.5">Apply Partner Voucher</label>
              <div className="flex">
                <input
                  type="text"
                  placeholder="e.g. NISHANGOLD"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-grow bg-black text-[#FFD700] px-3 py-2.5 text-xs border border-industrial-border rounded-l focus:outline-none focus:border-industrial-red uppercase font-bold placeholder-amber-400/30"
                />
                <button
                  type="submit"
                  className="bg-industrial-red hover:bg-industrial-red-hover text-white px-5 py-2 text-xs uppercase font-extrabold transition-colors rounded-r"
                >
                  Apply
                </button>
              </div>
              {couponError && (
                <p className="text-[10px] text-industrial-red mt-1 font-bold uppercase tracking-wider">Invalid or expired partner code.</p>
              )}
            </form>
          ) : (
            <button
              onClick={removeCoupon}
              className="text-[10px] text-industrial-red uppercase tracking-widest font-extrabold hover:underline block pt-2"
            >
              Remove Voucher Code
            </button>
          )}

          {/* Checkout Action button */}
          <button
            onClick={() => navigate("/checkout")}
            className="w-full bg-industrial-red hover:bg-industrial-red-hover text-white py-4 text-xs uppercase tracking-widest font-extrabold transition-colors flex items-center justify-center gap-2 rounded shadow-lg shadow-industrial-red/25"
          >
            Proceed to Secure Checkout
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}