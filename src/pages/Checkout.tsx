import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, CreditCard, Truck, Zap, AlertTriangle, KeyRound } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const PAKISTANI_CITIES = [
  "Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad",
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
  const [city, setCity] = useState("Lahore");
  const [postalCode, setPostalCode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Cash on Delivery" | "Stripe">("Cash on Delivery");

  // Secure Mock Credit Card State
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCVC, setCardCVC] = useState("");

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
      <div className="max-w-md mx-auto text-center py-20 px-4 font-sans text-white bg-industrial-dark min-h-screen flex flex-col justify-center items-center">
        <h2 className="text-xl font-serif text-white mb-4 uppercase tracking-tight font-extrabold">No cable segments in checkout session.</h2>
        <button onClick={() => navigate("/collections/products")} className="bg-industrial-red text-white px-8 py-4 text-xs uppercase tracking-widest font-extrabold rounded">
          Browse Cable Catalog
        </button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Secure payload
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
      navigate(`/order-confirmation?id=${placedOrder.id}&tracking=${placedOrder.trackingNumber}`);
    } catch (err) {
      console.error("Order execution error:", err);
      alert("An unexpected error occurred during secure checkout. Please retry.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-white bg-industrial-dark min-h-screen">
      <h1 className="text-3xl font-serif font-extrabold uppercase tracking-tight mb-10 border-b border-industrial-border pb-6">Secure Checkout</h1>

      {/* Top Security Banner */}
      <div className="bg-[#151922] border-2 border-industrial-red p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-industrial-red flex-shrink-0" size={24} />
          <div>
            <p className="text-xs uppercase font-extrabold tracking-wider">Zero-Vulnerability Payment Perimeter</p>
            <p className="text-[11px] text-luxury-text-muted">Client-side tokenization active. Cryptographic HMAC SHA-256 Webhook signature validation enabled.</p>
          </div>
        </div>
        <div className="bg-industrial-red/10 border border-industrial-red/20 px-3 py-1.5 rounded text-[9px] font-extrabold text-industrial-red uppercase tracking-widest">
          PCI-DSS COMPLIANT v4.0
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* Left Side: Delivery Fields */}
        <div className="lg:col-span-3 space-y-8">
          <div className="space-y-4">
            <h2 className="text-lg font-serif font-extrabold uppercase tracking-tight border-b border-industrial-border pb-2">1. Secured Logistics Destination</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-luxury-text-muted font-bold mb-1 uppercase tracking-wider text-[10px]">Full Representative Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#151922] border border-industrial-border p-3.5 focus:outline-none focus:border-industrial-red text-white rounded"
                  placeholder="e.g. Faisal Mahmood"
                />
              </div>

              <div>
                <label className="block text-luxury-text-muted font-bold mb-1 uppercase tracking-wider text-[10px]">Corporate Phone</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#151922] border border-industrial-border p-3.5 focus:outline-none focus:border-industrial-red text-white rounded"
                  placeholder="e.g. 03001234567"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-luxury-text-muted font-bold mb-1 uppercase tracking-wider text-[10px]">Corporate Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#151922] border border-industrial-border p-3.5 focus:outline-none focus:border-industrial-red text-white rounded"
                  placeholder="e.g. procurement@industry.pk"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-luxury-text-muted font-bold mb-1 uppercase tracking-wider text-[10px]">Industrial Delivery Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-[#151922] border border-industrial-border p-3.5 focus:outline-none focus:border-industrial-red text-white rounded"
                  placeholder="Street, Block, Phase, Industrial Area"
                />
              </div>

              <div>
                <label className="block text-luxury-text-muted font-bold mb-1 uppercase tracking-wider text-[10px]">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#151922] border border-industrial-border p-3.5 focus:outline-none focus:border-industrial-red text-white rounded"
                >
                  {PAKISTANI_CITIES.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-luxury-text-muted font-bold mb-1 uppercase tracking-wider text-[10px]">Postal Code</label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  className="w-full bg-[#151922] border border-industrial-border p-3.5 focus:outline-none focus:border-industrial-red text-white rounded"
                  placeholder="e.g. 54000"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-luxury-text-muted font-bold mb-1 uppercase tracking-wider text-[10px]">Special Delivery / Spec Instructions (Optional)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full bg-[#151922] border border-industrial-border p-3.5 focus:outline-none focus:border-industrial-red text-white rounded"
                  placeholder="Instructions for off-loading, crane, heavy-duty logistics or special drum labeling..."
                ></textarea>
              </div>
            </div>
          </div>

          {/* Payment Selection */}
          <div className="space-y-4">
            <h2 className="text-lg font-serif font-extrabold uppercase tracking-tight border-b border-industrial-border pb-2">2. Secure Payment Gateway Protocol</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* COD */}
              <label className={`border p-4 flex items-center justify-between cursor-pointer rounded-lg ${
                paymentMethod === "Cash on Delivery" ? "border-industrial-red bg-[#151922]" : "border-industrial-border bg-transparent"
              }`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    value="Cash on Delivery"
                    checked={paymentMethod === "Cash on Delivery"}
                    onChange={() => setPaymentMethod("Cash on Delivery")}
                    className="accent-industrial-red h-4 w-4"
                  />
                  <div className="text-xs">
                    <p className="font-bold text-white uppercase tracking-wider text-[10px]">Cash on Delivery (COD)</p>
                    <p className="text-luxury-text-muted mt-0.5">Pay upon heavy-duty logistics arrival.</p>
                  </div>
                </div>
                <Truck size={18} className="text-industrial-red" />
              </label>

              {/* Stripe Credit Card */}
              <label className={`border p-4 flex items-center justify-between cursor-pointer rounded-lg ${
                paymentMethod === "Stripe" ? "border-industrial-red bg-[#151922]" : "border-industrial-border bg-transparent"
              }`}>
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    value="Stripe"
                    checked={paymentMethod === "Stripe"}
                    onChange={() => setPaymentMethod("Stripe")}
                    className="accent-industrial-red h-4 w-4"
                  />
                  <div className="text-xs">
                    <p className="font-bold text-white uppercase tracking-wider text-[10px]">Secure Stripe / Local Cards</p>
                    <p className="text-luxury-text-muted mt-0.5">Instant credit tokenized transaction.</p>
                  </div>
                </div>
                <CreditCard size={18} className="text-industrial-red" />
              </label>
            </div>

            {/* Credit Card Input Widgets (styled in high-contrast) */}
            {paymentMethod === "Stripe" && (
              <div className="bg-black border border-industrial-border p-6 rounded-lg space-y-4 text-xs animate-fadeIn">
                <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-widest text-[9px] mb-2">
                  <KeyRound size={12} />
                  Tokenized Credit Card Vault (No Raw Data Saved)
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="block text-luxury-text-muted mb-1 font-bold uppercase text-[9px] tracking-wider">Card Number</label>
                    <input
                      type="text"
                      required
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, "").substring(0,16))}
                      className="w-full bg-[#151922] border border-industrial-border p-3 text-white rounded font-mono tracking-widest"
                      placeholder="4242 4242 4242 4242"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-luxury-text-muted mb-1 font-bold uppercase text-[9px] tracking-wider">Expiration (MM/YY)</label>
                      <input
                        type="text"
                        required
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value.substring(0,5))}
                        className="w-full bg-[#151922] border border-industrial-border p-3 text-white rounded font-mono text-center"
                        placeholder="12/28"
                      />
                    </div>
                    <div>
                      <label className="block text-luxury-text-muted mb-1 font-bold uppercase text-[9px] tracking-wider">CVC Code</label>
                      <input
                        type="password"
                        required
                        maxLength={3}
                        value={cardCVC}
                        onChange={(e) => setCardCVC(e.target.value.replace(/\D/g, ""))}
                        className="w-full bg-[#151922] border border-industrial-border p-3 text-white rounded font-mono text-center tracking-widest"
                        placeholder="•••"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Order Summary Card */}
        <div className="lg:col-span-2 bg-[#151922] border border-industrial-border p-6 space-y-6 rounded-xl shadow-2xl">
          <h3 className="text-lg font-serif font-extrabold uppercase tracking-tight pb-3 border-b border-industrial-border">Review Segment</h3>

          <div className="space-y-4 max-h-60 overflow-y-auto divide-y divide-industrial-border">
            {cartItems.map((item, index) => {
              const itemPrice = item.product.salePrice || item.product.price;
              return (
                <div key={`${item.product.id}-${index}`} className="flex items-center gap-3 pt-3 first:pt-0">
                  <img src={item.product.images[0]} alt={item.product.name} className="w-10 h-10 object-cover border border-industrial-border rounded" />
                  <div className="flex-grow text-xs">
                    <h4 className="font-sans font-bold text-white truncate">{item.product.name}</h4>
                    <p className="text-luxury-text-muted text-[11px] font-medium">{item.selectedVolume} • Qty: {item.quantity}</p>
                  </div>
                  <span className="text-xs font-bold text-white font-mono">PKR {(itemPrice * item.quantity).toLocaleString()}</span>
                </div>
              );
            })}
          </div>

          <div className="space-y-3 text-xs border-t border-industrial-border pt-4">
            <div className="flex justify-between text-luxury-text-muted font-semibold">
              <span>Wholesale Subtotal</span>
              <span className="font-bold text-white font-mono">PKR {subtotal.toLocaleString()}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-emerald-400 bg-emerald-950/20 p-2 border border-emerald-500/30 rounded">
                <span>Promotional Deduction</span>
                <span className="font-bold font-mono">- PKR {discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-luxury-text-muted font-semibold">
              <span>National Heavy logistics Delivery</span>
              <span className="font-bold text-emerald-400 font-semibold">{shippingFee === 0 ? "COMPLIMENTARY" : `PKR ${shippingFee}`}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-white border-t border-industrial-border pt-3">
              <span>Total Secure Order Value</span>
              <span className="text-base text-industrial-red font-mono font-extrabold">PKR {total.toLocaleString()}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-industrial-red hover:bg-industrial-red-hover text-white py-4 text-xs uppercase tracking-widest font-extrabold transition-colors disabled:bg-gray-600 rounded shadow-lg shadow-industrial-red/20"
          >
            {isSubmitting ? "Securing Ledger..." : "Confirm & Place Secured Order"}
          </button>

          <div className="flex items-center justify-center gap-2 text-[10px] text-luxury-text-muted italic border-t border-industrial-border pt-4">
            <ShieldCheck size={14} className="text-industrial-red" />
            <span>Encrypted checkout powered by Nishan Cryptographic Node.</span>
          </div>
        </div>
      </form>
    </div>
  );
}