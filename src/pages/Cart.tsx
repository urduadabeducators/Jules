import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trash2, Plus, Minus, Tag, ArrowRight } from "lucide-react";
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

  if (cartItems.length === 0) {
    return (
      <EmptyState
        title="Your Cart is Empty"
        description="Select from our range of high-concentration extraits and find your magnificent signature."
        actionText="Shop the Formulary"
        actionLink="/collections"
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      <h1 className="text-3xl font-serif text-luxury-text font-bold mb-10 border-b border-luxury-border pb-6">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-6">
          {cartItems.map((item, idx) => {
            const finalPrice = item.product.salePrice || item.product.price;
            return (
              <div
                key={`${item.product.id}-${item.selectedVolume}`}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between border border-luxury-border p-5 bg-white gap-4"
              >
                {/* Product Detail */}
                <div className="flex gap-4 items-center">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-16 h-20 object-cover bg-luxury-surface border border-luxury-border/60"
                  />
                  <div>
                    <h3 className="text-base font-sans font-semibold text-luxury-text">{item.product.name}</h3>
                    <p className="text-xs text-luxury-text-muted">Volume: {item.selectedVolume}</p>
                    <p className="text-xs text-luxury-gold font-bold mt-1">PKR {finalPrice.toLocaleString()}</p>
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center border border-luxury-border bg-luxury-surface">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.selectedVolume, item.quantity - 1)}
                    className="px-3 py-2 text-luxury-text hover:text-luxury-gold"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.selectedVolume, item.quantity + 1)}
                    className="px-3 py-2 text-luxury-text hover:text-luxury-gold"
                    aria-label="Increase quantity"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                {/* Subtotal & Delete */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-luxury-border/50">
                  <div className="text-right">
                    <p className="text-xs text-luxury-text-muted">Subtotal</p>
                    <p className="text-sm font-bold text-luxury-text">PKR {(finalPrice * item.quantity).toLocaleString()}</p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product.id, item.selectedVolume)}
                    className="text-luxury-text-muted hover:text-red-600 p-2"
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
        <div className="bg-luxury-surface border border-luxury-border p-6 space-y-6">
          <h3 className="text-lg font-serif text-luxury-text font-bold pb-3 border-b border-luxury-border">Order Summary</h3>

          <div className="space-y-3.5 text-xs">
            <div className="flex justify-between text-luxury-text-muted">
              <span>Cart Subtotal</span>
              <span className="font-semibold text-luxury-text">PKR {subtotal.toLocaleString()}</span>
            </div>

            {coupon && (
              <div className="flex justify-between text-green-700 bg-green-50 p-2 rounded">
                <span className="flex items-center gap-1">
                  <Tag size={12} /> Code <strong>{coupon.code}</strong> Applied
                </span>
                <span className="font-bold">- PKR {discountAmount.toLocaleString()}</span>
              </div>
            )}

            <div className="flex justify-between text-luxury-text-muted">
              <span>Shipping Fee (Nationwide)</span>
              <span className="font-semibold text-luxury-text">
                {shippingFee === 0 ? "Complimentary" : `PKR ${shippingFee}`}
              </span>
            </div>

            <div className="flex justify-between text-sm font-bold text-luxury-text pt-3 border-t border-luxury-border/80">
              <span>Grand Total</span>
              <span className="text-base text-luxury-gold">PKR {total.toLocaleString()}</span>
            </div>
          </div>

          {/* Coupon Input Form */}
          {!coupon ? (
            <form onSubmit={handleApplyCoupon} className="pt-2">
              <label className="block text-[10px] uppercase tracking-wider text-luxury-text-muted font-bold mb-1.5">Apply Promo Code</label>
              <div className="flex">
                <input
                  type="text"
                  placeholder="e.g. VELDETGOLD"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-grow bg-white text-luxury-text px-3 py-2 text-xs border border-luxury-border focus:outline-none focus:border-luxury-gold uppercase"
                />
                <button
                  type="submit"
                  className="bg-luxury-text hover:bg-luxury-gold text-white px-4 py-2 text-xs uppercase font-semibold transition-colors"
                >
                  Apply
                </button>
              </div>
              {couponError && (
                <p className="text-[10px] text-red-600 mt-1 font-medium">Invalid or expired luxury code.</p>
              )}
            </form>
          ) : (
            <button
              onClick={removeCoupon}
              className="text-[10px] text-red-600 uppercase tracking-widest font-semibold hover:underline block pt-2"
            >
              Remove Promo Code
            </button>
          )}

          {/* Checkout Action button */}
          <button
            onClick={() => navigate("/checkout")}
            className="w-full bg-luxury-text hover:bg-luxury-gold text-white py-4 text-xs uppercase tracking-widest font-bold transition-colors flex items-center justify-center gap-2"
          >
            Proceed to Checkout
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}