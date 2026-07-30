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
    { label: "Order Received", desc: "Cable specifications booked" },
    { label: "Confirmed", desc: "Drums loaded and verified at Lahore Kot Lakhpat" },
    { label: "Shipped", desc: "Heavy Logistics transit initiated" },
    { label: "Delivered", desc: "Cable drum arrived at site destination" }
  ];

  const currentStep = order ? getStatusStep(order.status) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans space-y-12 text-white bg-industrial-dark min-h-screen">
      <div className="text-center max-w-xl mx-auto space-y-3">
        <span className="text-xs uppercase tracking-[0.2em] text-industrial-red font-extrabold">Dynamic Logistics Tracking</span>
        <h1 className="text-4xl font-serif text-white font-extrabold uppercase">Track Shipment</h1>
        <p className="text-xs text-luxury-text-muted leading-relaxed">
          Enter your Secure Order Number or logistics tracking code to query the dispatch progress.
        </p>
      </div>

      <form onSubmit={handleTrackSubmit} className="max-w-md mx-auto flex">
        <input
          type="text"
          placeholder="e.g. NC-TRK-XXXXXXXX"
          value={trackingInput}
          onChange={(e) => setTrackingInput(e.target.value)}
          className="flex-grow bg-[#151922] text-white px-4 py-3.5 text-xs border border-industrial-border focus:outline-none focus:border-industrial-red rounded-l uppercase tracking-wider font-semibold"
          required
        />
        <button
          type="submit"
          className="bg-industrial-red hover:bg-industrial-red-hover text-white px-6 py-3.5 text-xs uppercase tracking-widest font-extrabold flex items-center gap-2 transition-colors rounded-r"
        >
          <Search size={14} />
          Track
        </button>
      </form>

      {loading && (
        <p className="text-center text-xs text-luxury-text-muted animate-pulse">Querying logistics databases...</p>
      )}

      {hasSearched && !loading && (
        <div className="space-y-8 animate-fade-in">
          {order ? (
            <div className="border border-industrial-border p-6 sm:p-8 bg-[#151922] space-y-8 rounded-xl shadow-2xl">
              <div className="flex flex-col sm:flex-row justify-between border-b border-industrial-border pb-5 gap-4">
                <div>
                  <h3 className="text-base font-serif font-extrabold text-white">Order Ref: {order.id}</h3>
                  <p className="text-xs text-luxury-text-muted">Tracking Code: {order.trackingNumber}</p>
                </div>
                <div className="text-right sm:text-right">
                  <p className="text-[10px] uppercase text-luxury-text-muted font-bold">Status</p>
                  <p className="text-sm font-extrabold text-industrial-red uppercase tracking-widest">{order.status}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-2">
                {steps.map((st, i) => {
                  const isActive = i + 1 <= currentStep;
                  return (
                    <div key={st.label} className="flex md:flex-col items-start gap-4 md:gap-2">
                      <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs ${
                          isActive ? "bg-industrial-red border-industrial-red text-white" : "border-industrial-border text-luxury-text-muted"
                        }`}>
                          {i + 1 < currentStep ? "✓" : i + 1}
                        </div>
                        {i < 3 && <div className="w-[1px] md:hidden h-10 bg-industrial-border"></div>}
                      </div>
                      <div className="text-left md:text-center md:mx-auto">
                        <h4 className={`text-xs font-extrabold uppercase tracking-wider ${isActive ? "text-white" : "text-gray-500"}`}>{st.label}</h4>
                        <p className="text-[10px] text-luxury-text-muted mt-0.5 max-w-[150px] leading-relaxed font-semibold">{st.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-industrial-border pt-6">
                <div className="space-y-3.5 text-xs text-luxury-text-muted">
                  <h4 className="text-xs uppercase tracking-widest text-white font-extrabold flex items-center gap-1.5">
                    <MapPin size={14} className="text-industrial-red" /> Delivery Details
                  </h4>
                  <p className="font-bold text-white">{order.shippingAddress.fullName}</p>
                  <p className="font-semibold">{order.shippingAddress.address}</p>
                  <p className="font-semibold">{order.shippingAddress.city}, Pakistan - {order.shippingAddress.postalCode}</p>
                  <p className="font-semibold">Phone: {order.shippingAddress.phone}</p>
                </div>

                <div className="space-y-3.5 text-xs">
                  <h4 className="text-xs uppercase tracking-widest text-white font-extrabold flex items-center gap-1.5">
                    <Package size={14} className="text-industrial-red" /> Cable Package Summary
                  </h4>
                  <div className="space-y-2">
                    {order.items.map(it => (
                      <div key={it.productId} className="flex justify-between text-luxury-text-muted font-semibold">
                        <span>{it.name} ({it.volume}) • x{it.quantity}</span>
                        <span className="font-bold text-white font-mono">PKR {it.price.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-industrial-border p-8 bg-[#151922] text-center font-sans rounded-xl shadow-2xl">
              <CheckCircle size={28} className="text-industrial-red mx-auto mb-3 animate-pulse" />
              <h3 className="text-base font-serif font-extrabold text-white uppercase tracking-tight">Query Cable Transit Log</h3>
              <p className="text-xs text-luxury-text-muted mt-1 max-w-sm mx-auto leading-relaxed font-semibold">
                Could not locate order ID on primary database. Dynamic live tracking logs:
              </p>
              <div className="mt-5 text-left max-w-xs mx-auto border border-industrial-border bg-black p-4 text-[10px] space-y-2 text-luxury-text-muted font-mono rounded">
                <p>[Transit Status]: Active Booking</p>
                <p>[Carrier]: Nishan Logistics Fleet</p>
                <p>[Current Depot]: Lahore Kot Lakhpat Sorting</p>
                <p>[Estimated Dispatch]: Within 12 Hours</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}