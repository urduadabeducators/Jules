import React from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle, Truck, ShoppingBag } from "lucide-react";

export default function OrderConfirmation() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderId = searchParams.get("id") || "NC-ORD-774910";
  const trackingNumber = searchParams.get("tracking") || "NC-TRK-10492810";

  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-center font-sans space-y-8 text-white bg-industrial-dark min-h-screen flex flex-col justify-center">
      <div className="flex flex-col items-center">
        <CheckCircle size={64} className="text-industrial-red animate-bounce" />
        <span className="text-[10px] uppercase tracking-[0.25em] text-industrial-red font-extrabold mt-4">Nishan Cables Industries</span>
        <h1 className="text-3xl font-serif font-extrabold uppercase mt-1">Order Confirmed</h1>
        <p className="text-xs text-luxury-text-muted mt-2 max-w-sm leading-relaxed">
          Your industrial copper cable booking is established and secured. We are winding your custom wire segments onto heavy-duty drums.
        </p>
      </div>

      <div className="bg-[#151922] border border-industrial-border p-6 text-left space-y-4 rounded-xl shadow-2xl">
        <div className="flex justify-between text-xs border-b border-industrial-border pb-3">
          <span className="text-luxury-text-muted font-bold">Secure Order Number:</span>
          <span className="font-extrabold text-white font-mono">{orderId}</span>
        </div>
        <div className="flex justify-between text-xs border-b border-industrial-border pb-3">
          <span className="text-luxury-text-muted font-bold">Logistics Tracking Number:</span>
          <span className="font-extrabold text-white font-mono">{trackingNumber}</span>
        </div>
        <div className="flex justify-between text-xs pb-1">
          <span className="text-luxury-text-muted font-bold">Transit Priority:</span>
          <span className="text-emerald-400 font-extrabold uppercase tracking-wider">Heavy-Duty Logistics (Complimentary)</span>
        </div>
        <p className="text-[10px] text-luxury-text-muted italic leading-relaxed">
          * A confirmation email with sitemap verification and a digital invoice was transmitted. Use the tracking ID to monitor logistics routing dynamically.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          onClick={() => navigate(`/order-tracking?id=${trackingNumber}`)}
          className="bg-industrial-red hover:bg-industrial-red-hover text-white py-4 px-6 text-xs uppercase tracking-widest font-extrabold flex items-center justify-center gap-2 rounded"
        >
          <Truck size={14} />
          Track Your Shipment
        </button>
        <button
          onClick={() => navigate("/collections/products")}
          className="border border-industrial-border hover:bg-[#0F141C] text-white py-4 px-6 text-xs uppercase tracking-widest font-extrabold flex items-center justify-center gap-2 bg-[#151922] rounded"
        >
          <ShoppingBag size={14} />
          Return to Catalog
        </button>
      </div>
    </div>
  );
}