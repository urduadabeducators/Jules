import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Send, Zap } from "lucide-react";
import { api, ContactInfo } from "../services/api";

export default function Footer() {
  const [contact, setContact] = useState<ContactInfo | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    api.getContactInfo().then(setContact).catch(console.error);
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setSubscribed(true);
      setNewsletterEmail("");
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer className="bg-[#151922] border-t border-industrial-border text-white font-sans mt-auto">
      {/* Upper Newsletter Signup */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-industrial-border flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="max-w-md">
          <h3 className="text-xl font-serif text-white tracking-wide font-extrabold uppercase">Stay Connected with Nishan</h3>
          <p className="text-xs text-luxury-text-muted mt-1 leading-relaxed">
            Subscribe to receive corporate announcements, technical standards updates, and B2B pricing catalogs straight to your inbox.
          </p>
        </div>
        <form onSubmit={handleSubscribe} className="w-full max-w-md flex">
          <input
            type="email"
            placeholder="Enter corporate email address"
            value={newsletterEmail}
            onChange={(e) => setNewsletterEmail(e.target.value)}
            className="flex-grow bg-[#0F141C] text-white px-4 py-3 text-sm border border-industrial-border focus:outline-none focus:border-industrial-red rounded-l"
            required
          />
          <button
            type="submit"
            className="bg-industrial-red hover:bg-industrial-red-hover text-white px-6 py-3 text-sm uppercase tracking-widest font-extrabold flex items-center gap-2 transition-colors rounded-r"
          >
            {subscribed ? "Subscribed" : "Subscribe"}
            {!subscribed && <Send size={16} />}
          </button>
        </form>
      </div>

      {/* Main Footer Links & Bio */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        {/* Col 1: Brand Philosophy */}
        <div className="flex flex-col space-y-4">
          <div className="flex items-center gap-2">
            <svg className="w-8 h-8 flex-shrink-0" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M50 5 L90 25 L90 65 L50 95 L10 65 L10 25 Z" fill="#E31E24" stroke="#FFD700" strokeWidth="4" />
              <path d="M55 20 L30 52 L52 52 L40 80 L70 42 L48 42 Z" fill="#FFD700" stroke="#000000" strokeWidth="1.5" />
            </svg>
            <span className="text-lg font-serif tracking-[0.1em] font-extrabold text-white">NISHAN CABLES</span>
          </div>
          <p className="text-xs text-luxury-text-muted leading-relaxed">
            Nishan Cables Industries is a multi-billion dollar wire & cable conglomerate. Delivering certified 99.99% pure copper solutions for power grids, solar farms, industrial plants, and premium residential spaces.
          </p>
        </div>

        {/* Col 2: Brand Navigation */}
        <div>
          <h4 className="text-xs uppercase tracking-widest text-white font-extrabold mb-4">Enterprise</h4>
          <ul className="space-y-3 text-xs">
            <li><Link to="/collections/products" className="text-luxury-text-muted hover:text-industrial-red transition-colors font-semibold">Cable Catalog</Link></li>
            <li><Link to="/about" className="text-luxury-text-muted hover:text-industrial-red transition-colors font-semibold">Our Story</Link></li>
            <li><Link to="/contact" className="text-luxury-text-muted hover:text-industrial-red transition-colors font-semibold">B2B Consultation</Link></li>
            <li><Link to="/order-tracking" className="text-luxury-text-muted hover:text-industrial-red transition-colors font-semibold font-semibold">Track Shipment</Link></li>
          </ul>
        </div>

        {/* Col 3: Client Policies */}
        <div>
          <h4 className="text-xs uppercase tracking-widest text-white font-extrabold mb-4">Industrial Care</h4>
          <ul className="space-y-3 text-xs">
            <li><Link to="/policies/shipping" className="text-luxury-text-muted hover:text-industrial-red transition-colors font-semibold">Logistics Policy</Link></li>
            <li><Link to="/policies/return" className="text-luxury-text-muted hover:text-industrial-red transition-colors font-semibold font-semibold">Returns & Exchanges</Link></li>
            <li><Link to="/policies/privacy" className="text-luxury-text-muted hover:text-industrial-red transition-colors font-semibold">Privacy Charter</Link></li>
            <li><Link to="/policies/terms" className="text-luxury-text-muted hover:text-industrial-red transition-colors font-semibold">Platform Terms</Link></li>
          </ul>
        </div>

        {/* Col 4: Contact & Concierge Address */}
        <div>
          <h4 className="text-xs uppercase tracking-widest text-white font-extrabold mb-4">Corporate Office</h4>
          {contact && (
            <ul className="space-y-4 text-xs text-luxury-text-muted">
              <li className="flex items-start gap-2 leading-relaxed">
                <MapPin size={18} className="text-industrial-red flex-shrink-0 mt-0.5" />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-industrial-red" />
                <span>{contact.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-industrial-red" />
                <span>{contact.email}</span>
              </li>
            </ul>
          )}
        </div>
      </div>

      {/* Footer copyright and social logos */}
      <div className="bg-[#0F141C] border-t border-industrial-border py-8 text-center text-xs text-luxury-text-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} Nishan Cables Industries. All Rights Reserved. ISO 9001:2015 Certified.</p>
          {contact && (
            <div className="flex space-x-4">
              <a href={contact.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-industrial-red">Instagram</a>
              <a href={contact.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-industrial-red">Facebook</a>
              <a href={contact.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="hover:text-industrial-red">Twitter</a>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}