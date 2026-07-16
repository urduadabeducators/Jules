import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, CreditCard, Truck, User, MapPin, ArrowRight, ArrowLeft, CheckCircle2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

const PAKISTANI_CITIES = [
  "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad",
  "Peshawar", "Multan", "Quetta", "Sialkot", "Gujranwala",
  "Hyderabad", "Bahawalpur", "Sargodha", "Abbottabad", "Sukkur"
];

function validatePakistaniPhone(phoneInput: string): { isValid: boolean; sanitized: string } {
  // Strip non-numeric characters
  const numericOnly = phoneInput.replace(/\D/g, "");

  // Validate format beginning with '03' (11 digits) or '923' (12 digits)
  const is11DigitFormat = numericOnly.startsWith("03") && numericOnly.length === 11;
  const is12DigitFormat = numericOnly.startsWith("923") && numericOnly.length === 12;

  if (is11DigitFormat || is12DigitFormat) {
    return { isValid: true, sanitized: numericOnly };
  }
  return { isValid: false, sanitized: numericOnly };
}

export default function Checkout() {
  const navigate = useNavigate();
  const { cartItems, subtotal, discountAmount, shippingFee, total, clearCart } = useCart();
  const { user } = useAuth();

  // Multi-step Navigation State
  const [currentStep, setCurrentStep] = useState(1); // 1: Customer Info, 2: Shipping, 3: Payment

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
  const [phoneError, setPhoneError] = useState("");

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
        <h2 className="text-xl font-serif text-white mb-4 uppercase tracking-wider">
          No formulations in your session checkout.
        </h2>
        <button
          onClick={() => navigate("/collections/products")}
          className="bg-luxury-gold text-black px-6 py-3.5 text-xs uppercase tracking-widest font-extrabold rounded"
        >
          Explore Scent Formulary
        </button>
      </div>
    );
  }

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError("");

    if (currentStep === 1) {
      // Validate Pakistani phone format
      const { isValid, sanitized } = validatePakistaniPhone(phone);
      if (!isValid) {
        setPhoneError(
          "Invalid phone format. Must be a valid Pakistani phone number starting with '03' (11 digits) or '923' (12 digits)."
        );
        return;
      }
      // Store sanitized phone format
      setPhone(sanitized);
      setCurrentStep(2);
    } else if (currentStep === 2) {
      if (!address.trim() || !postalCode.trim()) {
        alert("Please complete all shipping destination fields.");
        return;
      }
      setCurrentStep(3);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Re-verify phone just in case
    const { isValid, sanitized } = validatePakistaniPhone(phone);
    if (!isValid) {
      setPhoneError(
        "Invalid phone format. Must be a valid Pakistani phone number starting with '03' (11 digits) or '923' (12 digits)."
      );
      setIsSubmitting(false);
      setCurrentStep(1);
      return;
    }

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
        phone: sanitized,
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
      <div className="text-center max-w-xl mx-auto mb-12">
        <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-bold">
          House of Veldet Checkout
        </span>
        <h1 className="text-3xl font-serif text-white uppercase tracking-wider mt-1.5">
          Secured Checkout Portal
        </h1>
        <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
      </div>

      {/* Premium Multi-step Wizard Navigation Header */}
      <div className="max-w-3xl mx-auto mb-12 grid grid-cols-3 gap-4 text-center">
        {/* Step 1 Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-center">
            <span
              className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                currentStep >= 1
                  ? "bg-luxury-gold text-black border-luxury-gold shadow-md shadow-luxury-gold/10"
                  : "border-luxury-border text-luxury-text-muted"
              }`}
            >
              {currentStep > 1 ? <CheckCircle2 size={16} /> : "1"}
            </span>
          </div>
          <p
            className={`text-[10px] uppercase tracking-widest font-extrabold ${
              currentStep === 1 ? "text-luxury-gold" : "text-luxury-text-muted"
            }`}
          >
            Client Info
          </p>
        </div>

        {/* Step 2 Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-center">
            <span
              className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                currentStep >= 2
                  ? "bg-luxury-gold text-black border-luxury-gold shadow-md shadow-luxury-gold/10"
                  : "border-luxury-border text-luxury-text-muted"
              }`}
            >
              {currentStep > 2 ? <CheckCircle2 size={16} /> : "2"}
            </span>
          </div>
          <p
            className={`text-[10px] uppercase tracking-widest font-extrabold ${
              currentStep === 2 ? "text-luxury-gold" : "text-luxury-text-muted"
            }`}
          >
            Shipping
          </p>
        </div>

        {/* Step 3 Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-center">
            <span
              className={`w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                currentStep === 3
                  ? "bg-luxury-gold text-black border-luxury-gold shadow-md shadow-luxury-gold/10"
                  : "border-luxury-border text-luxury-text-muted"
              }`}
            >
              "3"
            </span>
          </div>
          <p
            className={`text-[10px] uppercase tracking-widest font-extrabold ${
              currentStep === 3 ? "text-luxury-gold" : "text-luxury-text-muted"
            }`}
          >
            Payment & Review
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* Left Side: Form wizard steps */}
        <div className="lg:col-span-3 space-y-6">
          {/* STEP 1: Customer Info Form */}
          {currentStep === 1 && (
            <form onSubmit={handleNextStep} className="space-y-6 bg-luxury-surface border border-luxury-border p-6 sm:p-8 rounded-xl">
              <h2 className="text-base font-serif text-white uppercase tracking-wider font-semibold border-b border-luxury-border/60 pb-3 flex items-center gap-2">
                <User size={16} className="text-luxury-gold" />
                1. Secured Customer Profile
              </h2>

              <div className="space-y-4 text-xs font-sans">
                <div>
                  <label className="block text-luxury-text-muted uppercase tracking-wider font-bold mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-black border border-luxury-border p-3.5 focus:outline-none focus:border-luxury-gold text-white rounded"
                    placeholder="e.g. Ahmad Raza"
                  />
                </div>

                <div>
                  <label className="block text-luxury-text-muted uppercase tracking-wider font-bold mb-1.5">
                    Contact Phone (Pakistani Format)
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-black border border-luxury-border p-3.5 focus:outline-none focus:border-luxury-gold text-white rounded font-mono"
                    placeholder="e.g. 03001234567 or 923001234567"
                  />
                  {phoneError && (
                    <p className="text-[10px] text-red-500 mt-1.5 leading-relaxed font-semibold">
                      {phoneError}
                    </p>
                  )}
                  <p className="text-[9px] text-luxury-text-muted mt-1 font-mono">
                    Must start with '03' (11 digits) or '923' (12 digits).
                  </p>
                </div>

                <div>
                  <label className="block text-luxury-text-muted uppercase tracking-wider font-bold mb-1.5">
                    Email Address (For Invoices & Tracking)
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-black border border-luxury-border p-3.5 focus:outline-none focus:border-luxury-gold text-white rounded"
                    placeholder="e.g. ahmad@gmail.com"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  type="submit"
                  className="bg-luxury-gold hover:bg-[#F3E5AB] text-black px-6 py-3.5 text-xs uppercase tracking-widest font-extrabold rounded inline-flex items-center gap-2 transition-all"
                >
                  Continue to Shipping
                  <ArrowRight size={13} />
                </button>
              </div>
            </form>
          )}

          {/* STEP 2: Shipping Destination Form */}
          {currentStep === 2 && (
            <form onSubmit={handleNextStep} className="space-y-6 bg-luxury-surface border border-luxury-border p-6 sm:p-8 rounded-xl">
              <h2 className="text-base font-serif text-white uppercase tracking-wider font-semibold border-b border-luxury-border/60 pb-3 flex items-center gap-2">
                <MapPin size={16} className="text-luxury-gold" />
                2. Secured Shipping Destination
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs font-sans">
                <div className="sm:col-span-2">
                  <label className="block text-luxury-text-muted uppercase tracking-wider font-bold mb-1.5">
                    Delivery Address
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-black border border-luxury-border p-3.5 focus:outline-none focus:border-luxury-gold text-white rounded"
                    placeholder="Street Address, Block, Apartment No, Sector"
                  />
                </div>

                <div>
                  <label className="block text-luxury-text-muted uppercase tracking-wider font-bold mb-1.5">
                    City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-black border border-luxury-border p-3.5 focus:outline-none focus:border-luxury-gold text-white rounded font-sans"
                  >
                    {PAKISTANI_CITIES.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-luxury-text-muted uppercase tracking-wider font-bold mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    className="w-full bg-black border border-luxury-border p-3.5 focus:outline-none focus:border-luxury-gold text-white rounded font-mono"
                    placeholder="e.g. 75500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-luxury-text-muted uppercase tracking-wider font-bold mb-1.5">
                    Special Scent / Ribbon Instructions (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="w-full bg-black border border-luxury-border p-3.5 focus:outline-none focus:border-luxury-gold text-white rounded"
                    placeholder="Instructions for express courier or ribbon gift boxing requests..."
                  ></textarea>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="border border-luxury-border hover:border-luxury-gold text-white px-5 py-3.5 text-xs uppercase tracking-widest font-bold rounded inline-flex items-center gap-2 transition-all"
                >
                  <ArrowLeft size={13} />
                  Back
                </button>
                <button
                  type="submit"
                  className="bg-luxury-gold hover:bg-[#F3E5AB] text-black px-6 py-3.5 text-xs uppercase tracking-widest font-extrabold rounded inline-flex items-center gap-2 transition-all"
                >
                  Continue to Payment
                  <ArrowRight size={13} />
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Payment Protocol Selection */}
          {currentStep === 3 && (
            <form onSubmit={handleSubmitOrder} className="space-y-6 bg-luxury-surface border border-luxury-border p-6 sm:p-8 rounded-xl">
              <h2 className="text-base font-serif text-white uppercase tracking-wider font-semibold border-b border-luxury-border/60 pb-3 flex items-center gap-2">
                <CreditCard size={16} className="text-luxury-gold" />
                3. Select Scent Payment Protocol
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Cash on Delivery (COD) - Standard Pre-Selected Option */}
                <label className={`border p-5 rounded-lg flex items-center justify-between cursor-pointer transition-all ${
                  paymentMethod === "Cash on Delivery" ? "border-luxury-gold bg-black/60 shadow-lg shadow-luxury-gold/5" : "border-luxury-border bg-black/20"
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
                      <p className="font-bold text-white uppercase tracking-wider">Cash on Delivery (COD)</p>
                      <p className="text-luxury-text-muted mt-1 leading-relaxed">Pay upon express parcel arrival at your doorstep.</p>
                    </div>
                  </div>
                  <Truck size={20} className="text-luxury-gold flex-shrink-0 ml-3" />
                </label>

                {/* Simulated PayFast Credit/Debit Card Option */}
                <label className={`border p-5 rounded-lg flex items-center justify-between cursor-pointer transition-all ${
                  paymentMethod === "PayFast" ? "border-luxury-gold bg-black/60 shadow-lg shadow-luxury-gold/5" : "border-luxury-border bg-black/20"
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
                      <p className="font-bold text-white uppercase tracking-wider">Simulated PayFast Gateway</p>
                      <p className="text-luxury-text-muted mt-1 leading-relaxed">Instant secure online Debit / Credit card processing.</p>
                    </div>
                  </div>
                  <CreditCard size={20} className="text-luxury-gold flex-shrink-0 ml-3" />
                </label>
              </div>

              {/* Scent Review Summary Confirmation */}
              <div className="p-4 bg-black/40 border border-luxury-border rounded-lg text-xs space-y-2 font-sans">
                <p className="font-bold text-luxury-gold uppercase tracking-wider">Maison Verification Details:</p>
                <div className="grid grid-cols-2 gap-2 text-luxury-text-muted font-mono text-[11px]">
                  <div>Client Name: <span className="text-white">{fullName}</span></div>
                  <div>Contact Phone: <span className="text-white">+{phone}</span></div>
                  <div className="col-span-2">Shipping Destination: <span className="text-white">{address}, {city}</span></div>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevStep}
                  className="border border-luxury-border hover:border-luxury-gold text-white px-5 py-3.5 text-xs uppercase tracking-widest font-bold rounded inline-flex items-center gap-2 transition-all"
                >
                  <ArrowLeft size={13} />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-luxury-gold hover:bg-[#F3E5AB] text-black px-8 py-3.5 text-xs uppercase tracking-widest font-extrabold rounded inline-flex items-center gap-2 transition-all disabled:bg-gray-400"
                >
                  {isSubmitting ? "Securing Order..." : "Confirm & Place Scent Order"}
                  <ArrowRight size={13} />
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Side: Order Summary Card */}
        <div className="lg:col-span-2 bg-luxury-surface border border-luxury-border p-6 space-y-6 rounded-xl h-fit">
          <h3 className="text-base font-serif text-white font-bold pb-3 border-b border-luxury-border uppercase tracking-wider">
            Review Formulation
          </h3>

          <div className="space-y-4 max-h-64 overflow-y-auto divide-y divide-luxury-border/60">
            {cartItems.map((item, index) => {
              const itemPrice = item.product.salePrice || item.product.price;
              return (
                <div key={`${item.product.id}-${index}`} className="flex items-center gap-4.5 pt-4 first:pt-0">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-12 h-15 object-cover border border-luxury-border/60 rounded"
                  />
                  <div className="flex-grow text-xs">
                    <h4 className="font-sans font-semibold text-white truncate">{item.product.name}</h4>
                    <p className="text-luxury-text-muted mt-0.5">{item.selectedVolume} • Qty: {item.quantity}</p>
                  </div>
                  <span className="text-xs font-bold text-white font-mono">
                    PKR {(itemPrice * item.quantity).toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="space-y-3.5 text-xs border-t border-luxury-border pt-4">
            <div className="flex justify-between text-luxury-text-muted font-sans">
              <span>Subtotal</span>
              <span className="font-mono text-white">PKR {subtotal.toLocaleString()}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-green-500 font-sans">
                <span>Promotional Deduction</span>
                <span className="font-mono">- PKR {discountAmount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-luxury-text-muted font-sans">
              <span>National Express Delivery</span>
              <span className="font-semibold text-white">
                {shippingFee === 0 ? "Complimentary" : `PKR ${shippingFee}`}
              </span>
            </div>
            <div className="flex justify-between text-sm font-bold text-white border-t border-luxury-border pt-3.5">
              <span>Grand Total</span>
              <span className="text-base text-luxury-gold font-mono">PKR {total.toLocaleString()}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-[10px] text-luxury-text-muted italic border-t border-luxury-border/40 pt-4">
            <ShieldCheck size={14} className="text-luxury-gold" />
            <span>Encrypted checkout powered by House of Veldet.</span>
          </div>
        </div>
      </div>
    </div>
  );
}