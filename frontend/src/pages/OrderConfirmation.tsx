import React from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle, Truck, ShoppingBag } from "lucide-react";

export default function OrderConfirmation() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get("id") || "VD-ORD-774910";
  const trackingNumber = searchParams.get("tracking") || "VD-TRK-10492810";

  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center font-sans space-y-8">
      <div className="flex flex-col items-center">
        <CheckCircle size={64} className="text-luxury-gold animate-bounce" />
        <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold mt-4">House of Veldet</span>
        <h1 className="text-3xl font-serif text-luxury-text font-bold mt-1">Thank you for your order</h1>
        <p className="text-sm text-luxury-text-muted mt-2 max-w-sm">
          Your scent formulary booking is secured. We are packaging your premium extraits in temperature-controlled boxes.
        </p>
      </div>

      <div className="bg-luxury-surface border border-luxury-border p-6 text-left space-y-4">
        <div className="flex justify-between text-xs border-b border-luxury-border/60 pb-3">
          <span className="text-luxury-text-muted font-medium">Order Number:</span>
          <span className="font-bold text-luxury-text">{orderId}</span>
        </div>
        <div className="flex justify-between text-xs border-b border-luxury-border/60 pb-3">
          <span className="text-luxury-text-muted font-medium">Tracking Number:</span>
          <span className="font-bold text-luxury-text">{trackingNumber}</span>
        </div>
        <div className="flex justify-between text-xs pb-1">
          <span className="text-luxury-text-muted font-medium">Delivery Speed:</span>
          <span className="text-luxury-gold font-bold">Express Shipping (Complimentary)</span>
        </div>
        <p className="text-[10px] text-luxury-text-muted italic leading-relaxed">
          * A confirmation email with sitemap verification and a digital receipt was sent. Use the tracking ID to monitor parcel routing dynamically.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={() => navigate(`/order-tracking?id=${trackingNumber}`)}
          className="bg-luxury-gold hover:bg-luxury-gold-hover text-white py-3.5 px-6 text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2"
        >
          <Truck size={14} />
          Track Your Scent
        </button>
        <button
          onClick={() => navigate("/collections")}
          className="border border-luxury-border hover:bg-luxury-surface text-luxury-text py-3.5 px-6 text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 bg-white"
        >
          <ShoppingBag size={14} />
          Return to Formulary
        </button>
      </div>
    </div>
  );
}