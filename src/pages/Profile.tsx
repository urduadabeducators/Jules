import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, LogOut, Package, MapPin, Check, Save } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const PAKISTANI_CITIES = [
  "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad",
  "Peshawar", "Multan", "Quetta", "Sialkot", "Gujranwala"
];

export default function Profile() {
  const navigate = useNavigate();
  const { user, token, orders, logout, updateProfile, refreshOrders } = useAuth();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Karachi");
  const [postalCode, setPostalCode] = useState("");

  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate("/login");
    } else if (user) {
      setFullName(user.fullName || "");
      setPhone(user.phone || "");
      setAddress(user.address || "");
      setCity(user.city || "Karachi");
      setPostalCode(user.postalCode || "");
      refreshOrders().catch(console.error);
    }
  }, [token, user, navigate]);

  if (!user) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName,
      phone,
      address,
      city,
      postalCode
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 5000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans space-y-12">
      <div className="border-b border-luxury-border pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-luxury-surface border border-luxury-border flex items-center justify-center rounded-full">
            <User size={24} className="text-luxury-gold" />
          </div>
          <div>
            <h1 className="text-3xl font-serif text-luxury-text font-bold">Maison Client Profile</h1>
            <p className="text-sm text-luxury-text-muted mt-0.5">Welcome back, {user.fullName}. Manage your private reserve configurations.</p>
          </div>
        </div>
        <button
          onClick={() => {
            logout();
            navigate("/");
          }}
          className="text-xs uppercase tracking-widest text-red-600 font-bold border border-red-200 px-4 py-2 hover:bg-red-50 transition-colors bg-white flex items-center gap-1.5"
        >
          <LogOut size={14} />
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        {/* Profile Editing Form */}
        <div className="lg:col-span-1 border border-luxury-border p-6 bg-white space-y-6">
          <h3 className="text-base font-serif font-bold text-luxury-text border-b border-luxury-border/60 pb-2 flex items-center gap-1.5">
            <MapPin size={16} className="text-luxury-gold" /> Address Coordinates
          </h3>

          {saveSuccess && (
            <div className="bg-green-50 border border-green-200 text-green-800 text-xs p-3 rounded font-medium flex items-center gap-1">
              <Check size={14} /> Profile details saved successfully.
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block text-luxury-text-muted font-medium mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-white border border-luxury-border p-2.5 focus:outline-none focus:border-luxury-gold"
              />
            </div>
            <div>
              <label className="block text-luxury-text-muted font-medium mb-1">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-white border border-luxury-border p-2.5 focus:outline-none focus:border-luxury-gold"
                placeholder="03001234567"
              />
            </div>
            <div>
              <label className="block text-luxury-text-muted font-medium mb-1">Street Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-white border border-luxury-border p-2.5 focus:outline-none focus:border-luxury-gold"
              />
            </div>
            <div>
              <label className="block text-luxury-text-muted font-medium mb-1">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-white border border-luxury-border p-2.5 focus:outline-none focus:border-luxury-gold font-sans"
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
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full bg-white border border-luxury-border p-2.5 focus:outline-none focus:border-luxury-gold"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-luxury-text hover:bg-luxury-gold text-white text-xs uppercase tracking-widest font-semibold py-3 transition-colors flex items-center justify-center gap-1.5"
            >
              <Save size={14} />
              Save Settings
            </button>
          </form>
        </div>

        {/* Historic Orders */}
        <div className="lg:col-span-2 border border-luxury-border p-6 sm:p-8 bg-white space-y-6">
          <h3 className="text-base font-serif font-bold text-luxury-text border-b border-luxury-border/60 pb-2 flex items-center gap-1.5">
            <Package size={18} className="text-luxury-gold" /> Order Ledger ({orders.length})
          </h3>

          {orders.length === 0 ? (
            <div className="text-center py-12 text-sm text-luxury-text-muted">
              No historical formulations ordered in this customer account yet.
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map(or => (
                <div key={or.id} className="border border-luxury-border p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between text-xs border-b border-luxury-border pb-3 gap-2">
                    <div>
                      <p className="font-semibold text-luxury-text">Order: {or.id}</p>
                      <p className="text-[10px] text-luxury-text-muted">Booked: {new Date(or.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-[10px] text-luxury-text-muted">Status</p>
                      <p className="font-bold text-luxury-gold uppercase tracking-widest">{or.status}</p>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    {or.items.map(it => (
                      <div key={it.productId} className="flex justify-between text-luxury-text-muted">
                        <span>{it.name} ({it.volume}) x {it.quantity}</span>
                        <span>PKR {it.price.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-luxury-border/60 text-xs">
                    <Link
                      to={`/order-tracking?id=${or.trackingNumber}`}
                      className="text-luxury-gold font-bold hover:underline"
                    >
                      Track Shipment ({or.trackingNumber})
                    </Link>
                    <span className="font-bold text-luxury-text">Total: PKR {or.total.toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}