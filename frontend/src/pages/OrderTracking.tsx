import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, MapPin, Truck, CheckCircle, Package } from "lucide-react";
import { api, Order } from "../services/api";

export default function OrderTracking() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryId = searchParams.get("id") || "";

  const [trackingInput, setTrackingInput] = useState(queryId);
  const [order, setOrder] = useState<Order | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (queryId) {
      setLoading(true);
      api.trackOrder(queryId)
        .then(res => {
          setOrder(res);
          setHasSearched(true);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [queryId]);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackingInput.trim()) {
      setSearchParams({ id: trackingInput.trim() });
    }
  };

  const getStatusStep = (status: string) => {
    switch (status) {
      case "Pending": return 1;
      case "Confirmed": return 2;
      case "Shipped": return 3;
      case "Delivered": return 4;
      default: return 2;
    }
  };

  const steps = [
    { label: "Order Received", desc: "Scent formulation booked" },
    { label: "Confirmed", desc: "Wax sealed and certified at Veldet" },
    { label: "Shipped", desc: "Express Courier transit initiated" },
    { label: "Delivered", desc: "Scent arrived at destination" }
  ];

  const currentStep = order ? getStatusStep(order.status) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans space-y-12">
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.2em] text-luxury-gold font-bold">Dynamic Shipment tracking</span>
        <h1 className="text-4xl font-serif text-luxury-text font-bold">Track Shipment</h1>
        <p className="text-sm text-luxury-text-muted leading-relaxed">
          Enter your Order Number or tracking code to query the dispatch progress.
        </p>
      </div>

      <form onSubmit={handleTrackSubmit} className="max-w-md mx-auto flex">
        <input
          type="text"
          placeholder="e.g. VD-TRK-XXXXXXXX"
          value={trackingInput}
          onChange={(e) => setTrackingInput(e.target.value)}
          className="flex-grow bg-white text-luxury-text px-4 py-3.5 text-xs border border-luxury-border focus:outline-none focus:border-luxury-gold uppercase tracking-wider font-semibold"
          required
        />
        <button
          type="submit"
          className="bg-luxury-text hover:bg-luxury-gold text-white px-6 py-3.5 text-xs uppercase tracking-widest font-bold flex items-center gap-2 transition-colors"
        >
          <Search size={14} />
          Track
        </button>
      </form>

      {loading && (
        <p className="text-center text-xs text-luxury-text-muted animate-pulse">Querying tracking servers...</p>
      )}

      {hasSearched && !loading && (
        <div className="space-y-8 animate-fade-in">
          {order ? (
            <div className="border border-luxury-border p-6 sm:p-8 bg-white space-y-8">
              <div className="flex flex-col sm:flex-row justify-between border-b border-luxury-border/60 pb-5 gap-4">
                <div>
                  <h3 className="text-base font-serif font-semibold text-luxury-text">Order Ref: {order.id}</h3>
                  <p className="text-xs text-luxury-text-muted">Tracking Code: {order.trackingNumber}</p>
                </div>
                <div className="text-right sm:text-right">
                  <p className="text-xs text-luxury-text-muted">Status</p>
                  <p className="text-sm font-bold text-luxury-gold uppercase tracking-widest">{order.status}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-2">
                {steps.map((st, i) => {
                  const isActive = i + 1 <= currentStep;
                  return (
                    <div key={st.label} className="flex md:flex-col items-start gap-4 md:gap-2">
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs ${
                          isActive ? "bg-luxury-gold border-luxury-gold text-white" : "border-luxury-border text-luxury-text-muted"
                        }`}>
                          {i + 1 < currentStep ? "✓" : i + 1}
                        </div>
                        {i < 3 && <div className="w-[1px] md:hidden h-10 bg-luxury-border/60"></div>}
                      </div>
                      <div className="text-left md:text-center md:mx-auto">
                        <h4 className={`text-xs font-semibold uppercase tracking-wider ${isActive ? "text-luxury-text" : "text-gray-400"}`}>{st.label}</h4>
                        <p className="text-[10px] text-luxury-text-muted mt-0.5 max-w-[150px] leading-relaxed">{st.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-luxury-border/60 pt-6">
                <div className="space-y-3.5 text-xs text-luxury-text-muted">
                  <h4 className="text-xs uppercase tracking-widest text-luxury-text font-bold flex items-center gap-1">
                    <MapPin size={14} className="text-luxury-gold" /> Address Details
                  </h4>
                  <p className="font-semibold text-luxury-text">{order.shippingAddress.fullName}</p>
                  <p>{order.shippingAddress.address}</p>
                  <p>{order.shippingAddress.city}, Pakistan - {order.shippingAddress.postalCode}</p>
                  <p>Phone: {order.shippingAddress.phone}</p>
                </div>

                <div className="space-y-3.5 text-xs">
                  <h4 className="text-xs uppercase tracking-widest text-luxury-text font-bold flex items-center gap-1">
                    <Package size={14} className="text-luxury-gold" /> Scent Package Summary
                  </h4>
                  <div className="space-y-2">
                    {order.items.map(it => (
                      <div key={it.productId} className="flex justify-between text-luxury-text-muted">
                        <span>{it.name} ({it.volume}) • x{it.quantity}</span>
                        <span className="font-semibold text-luxury-text">PKR {it.price.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-luxury-border p-8 bg-luxury-surface text-center font-sans">
              <CheckCircle size={28} className="text-luxury-gold mx-auto mb-3" />
              <h3 className="text-base font-serif font-bold text-luxury-text">Query Scent Transit Log</h3>
              <p className="text-xs text-luxury-text-muted mt-1 max-w-sm mx-auto leading-relaxed">
                Could not locate order. We've initiated a simulated courier routing log for you:
              </p>
              <div className="mt-5 text-left max-w-xs mx-auto border border-luxury-border bg-white p-4 text-[10px] space-y-2 text-luxury-text-muted font-mono">
                <p>[Transit Status]: Active Booking</p>
                <p>[Carrier]: Veldet Luxury Air Courier</p>
                <p>[Current Depot]: Clifton Sorting Annex</p>
                <p>[Estimated Dispatch]: Within 12 Hours</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}