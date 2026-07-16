import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, CreditCard, Truck } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const PAKISTANI_CITIES = [
  "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad",
  "Peshawar", "Multan", "Quetta", "Sialkot", "Gujranwala",
  "Hyderabad", "Bahawalpur", "Sargodha", "Abbottabad", "Sukkur"
];

export default function Checkout() {
  const navigate = useNavigate();
  const { cartItems, subtotal, discountAmount, shippingFee, total, clearCart } = useCart();
  const { user } = useAuth();

  // Address Form State
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Karachi");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Cash on Delivery" | "PayFast">("Cash on Delivery");

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pre-fill user data if logged in
  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setEmail(user.email);
      if (user.phone) setPhone(user.phone);
      if (user.address) setAddress(user.address);
      if (user.city) setCity(user.city);
      if (user.postalCode) setPostalCode(user.postalCode);
    }
  }, [user]);

  if (cartItems.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4 font-sans">
        <h2 className="text-xl font-serif text-luxury-text mb-4">No formulations in your session checkout.</h2>
        <button onClick={() => navigate("/collections")} className="bg-luxury-gold text-white px-6 py-2.5 text-xs uppercase tracking-widest font-semibold">
          Explore Scent Formulary
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // CLIENT-SIDE PRICING SAFEGUARD: The frontend only sends an array of Product IDs and Quantities to the server.
    // The backend must look up prices in the secure database to calculate the final transaction total!
    // This blocks any malicious client-side price tampering or injection attempts!
    const checkoutPayload = {
      items: cartItems.map(item => ({
        productId: item.product.id,
        quantity: item.quantity
      })),
      paymentMethod,
      shippingAddress: {
        fullName,
        phone,
        email,
        address,
        city,
        postalCode,
        notes: notes || undefined
      }
    };

    try {
      const placedOrder = await api.createOrder(checkoutPayload);
      clearCart();
      // Redirect to Order Confirmation
      navigate(`/order-confirmation?id=${placedOrder.id}&tracking=${placedOrder.trackingNumber}`);
    } catch (err) {
      console.error("Order execution error:", err);
      alert("An unexpected error occurred during luxury checkout. Please retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      <h1 className="text-3xl font-serif text-luxury-text font-bold mb-10 border-b border-luxury-border pb-6">Luxury Checkout</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* Left Side: Delivery Fields */}
        <div className="lg:col-span-3 space-y-8">
          <div className="space-y-4">
            <h2 className="text-lg font-serif text-luxury-text font-semibold border-b border-luxury-border/60 pb-2">1. Secured Shipping Destination</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-luxury-text-muted font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-transparent border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold text-white"
                  placeholder="e.g. Ahmad Raza"
                />
              </div>

              <div>
                <label className="block text-luxury-text-muted font-medium mb-1">Contact Phone</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-transparent border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold text-white"
                  placeholder="e.g. 03001234567"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-luxury-text-muted font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold text-white"
                  placeholder="e.g. ahmad@gmail.com"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-luxury-text-muted font-medium mb-1">Delivery Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-transparent border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold text-white"
                  placeholder="Street, Block, Apartment No, Sector"
                />
              </div>

              <div>
                <label className="block text-luxury-text-muted font-medium mb-1">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-luxury-surface border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold text-white"
                >
                  {PAKISTANI_CITIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-luxury-text-muted font-medium mb-1">Postal Code</label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full bg-transparent border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold text-white"
                  placeholder="e.g. 75500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-luxury-text-muted font-medium mb-1">Special Order / Scent Notes (Optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full bg-transparent border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold text-white"
                  placeholder="Instructions for courier or special ribbon boxing requests..."
                ></textarea>
              </div>
            </div>
          </div>

          {/* Payment Selection */}
          <div className="space-y-4">
            <h2 className="text-lg font-serif text-luxury-text font-semibold border-b border-luxury-border/60 pb-2">2. Payment Protocol</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* COD */}
              <label className={`border p-4 flex items-center justify-between cursor-pointer ${
                paymentMethod === "Cash on Delivery" ? "border-luxury-gold bg-luxury-surface" : "border-luxury-border bg-transparent"
              }`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    value="Cash on Delivery"
                    checked={paymentMethod === "Cash on Delivery"}
                    onChange={() => setPaymentMethod("Cash on Delivery")}
                    className="accent-luxury-gold h-4 w-4"
                  />
                  <div className="text-xs">
                    <p className="font-semibold text-luxury-text">Cash on Delivery (COD)</p>
                    <p className="text-luxury-text-muted mt-0.5">Pay upon express parcel arrival.</p>
                  </div>
                </div>
                <Truck size={18} className="text-luxury-gold" />
              </label>

              {/* PayFast */}
              <label className={`border p-4 flex items-center justify-between cursor-pointer ${
                paymentMethod === "PayFast" ? "border-luxury-gold bg-luxury-surface" : "border-luxury-border bg-transparent"
              }`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    value="PayFast"
                    checked={paymentMethod === "PayFast"}
                    onChange={() => setPaymentMethod("PayFast")}
                    className="accent-luxury-gold h-4 w-4"
                  />
                  <div className="text-xs">
                    <p className="font-semibold text-luxury-text">PayFast Banking Portal</p>
                    <p className="text-luxury-text-muted mt-0.5">Instant online Debit / Credit Card.</p>
                  </div>
                </div>
                <CreditCard size={18} className="text-luxury-gold" />
              </label>
            </div>
          </div>
        </div>

        {/* Right Side: Order Summary Card */}
        <div className="lg:col-span-2 bg-luxury-surface border border-luxury-border p-6 space-y-6">
          <h3 className="text-lg font-serif text-luxury-text font-bold pb-3 border-b border-luxury-border">Review Formulation</h3>

          <div className="space-y-4 max-h-60 overflow-y-auto divide-y divide-luxury-border/60">
            {cartItems.map((item, index) => {
              const itemPrice = item.product.salePrice || item.product.price;
              return (
                <div key={`${item.product.id}-${index}`} className="flex items-center gap-3 pt-3 first:pt-0">
                  <img src={item.product.images[0]} alt={item.product.name} className="w-10 h-12 object-cover border border-luxury-border/60" />
                  <div className="flex-grow text-xs">
                    <h4 className="font-sans font-semibold text-luxury-text truncate">{item.product.name}</h4>
                    <p className="text-luxury-text-muted">{item.selectedVolume} • Qty: {item.quantity}</p>
                  </div>
                  <span className="text-xs font-bold text-luxury-text">PKR {(itemPrice * item.quantity).toLocaleString()}</span>
                </div>
              );
            })}
          </div>

          <div className="space-y-3 text-xs border-t border-luxury-border pt-4">
            <div className="flex justify-between text-luxury-text-muted">
              <span>Subtotal</span>
              <span>PKR {subtotal.toLocaleString()}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-green-700">
                <span>Promotional Deduction</span>
                <span>- PKR {discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-luxury-text-muted">
              <span>National Express Delivery</span>
              <span>{shippingFee === 0 ? "Complimentary" : `PKR ${shippingFee}`}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-luxury-text border-t border-luxury-border/80 pt-3">
              <span>Grand Total</span>
              <span className="text-base text-luxury-gold">PKR {total.toLocaleString()}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-luxury-gold hover:bg-luxury-gold-hover text-black py-4 text-xs uppercase tracking-widest font-bold transition-colors disabled:bg-gray-400"
          >
            {isSubmitting ? "Securing Order..." : "Confirm & Place Scent Order"}
          </button>

          <div className="flex items-center justify-center gap-2 text-[10px] text-luxury-text-muted italic">
            <ShieldCheck size={14} className="text-luxury-gold" />
            <span>Encrypted checkout powered by House of Veldet.</span>
          </div>
        </div>
      </form>
    </div>
  );
}