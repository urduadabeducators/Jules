import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Send } from "lucide-react";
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
    <footer className="bg-luxury-surface border-t border-luxury-border text-luxury-text font-sans mt-auto">
      {/* Upper Newsletter Signup */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-luxury-border flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="max-w-md">
          <h3 className="text-xl font-serif text-luxury-text tracking-wide font-semibold">Join the House of Veldet</h3>
          <p className="text-sm text-luxury-text-muted mt-1">
            Subscribe to receive exclusive access to private reserve scent releases, styling recommendations, and members-only events.
          </p>
        </div>
        <form onSubmit={handleSubscribe} className="w-full max-w-md flex">
          <input
            type="email"
            placeholder="Enter your email address"
            value={newsletterEmail}
            onChange={(e) => setNewsletterEmail(e.target.value)}
            className="flex-grow bg-white text-luxury-text px-4 py-3 text-sm border border-luxury-border focus:outline-none focus:border-luxury-gold"
            required
          />
          <button
            type="submit"
            className="bg-luxury-gold hover:bg-luxury-gold-hover text-white px-6 py-3 text-sm uppercase tracking-widest font-semibold flex items-center gap-2 transition-colors"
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
          <span className="text-2xl font-serif tracking-[0.2em] font-bold text-luxury-text">VELDET</span>
          <p className="text-sm text-luxury-text-muted leading-relaxed">
            Inspired by timeless fine fragrance traditions, the House of Veldet designs ultra-premium, high-concentration Extraits de Parfum celebrating purity, sophistication, and majestic Cambodian Oud.
          </p>
        </div>

        {/* Col 2: Brand Navigation */}
        <div>
          <h4 className="text-xs uppercase tracking-widest text-luxury-text font-semibold mb-4">The Maison</h4>
          <ul className="space-y-3">
            <li><Link to="/collections" className="text-sm text-luxury-text-muted hover:text-luxury-gold transition-colors">Our Collections</Link></li>
            <li><Link to="/about" className="text-sm text-luxury-text-muted hover:text-luxury-gold transition-colors">The Veldet Story</Link></li>
            <li><Link to="/contact" className="text-sm text-luxury-text-muted hover:text-luxury-gold transition-colors">Contact Concierge</Link></li>
            <li><Link to="/order-tracking" className="text-sm text-luxury-text-muted hover:text-luxury-gold transition-colors">Track Shipment</Link></li>
          </ul>
        </div>

        {/* Col 3: Client Policies */}
        <div>
          <h4 className="text-xs uppercase tracking-widest text-luxury-text font-semibold mb-4">Client Care</h4>
          <ul className="space-y-3">
            <li><Link to="/policies/shipping" className="text-sm text-luxury-text-muted hover:text-luxury-gold transition-colors">Shipping Policy</Link></li>
            <li><Link to="/policies/return" className="text-sm text-luxury-text-muted hover:text-luxury-gold transition-colors">Returns & Refunds</Link></li>
            <li><Link to="/policies/privacy" className="text-sm text-luxury-text-muted hover:text-luxury-gold transition-colors">Privacy Charter</Link></li>
            <li><Link to="/policies/terms" className="text-sm text-luxury-text-muted hover:text-luxury-gold transition-colors">Terms of Platform</Link></li>
          </ul>
        </div>

        {/* Col 4: Contact & Concierge Address */}
        <div>
          <h4 className="text-xs uppercase tracking-widest text-luxury-text font-semibold mb-4">Veldet Salon</h4>
          {contact && (
            <ul className="space-y-4 text-sm text-luxury-text-muted">
              <li className="flex items-start gap-2">
                <MapPin size={18} className="text-luxury-gold flex-shrink-0 mt-0.5" />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone size={16} className="text-luxury-gold" />
                <span>{contact.phone}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail size={16} className="text-luxury-gold" />
                <span>{contact.email}</span>
              </li>
            </ul>
          )}
        </div>
      </div>

      {/* Footer copyright and social logos */}
      <div className="bg-luxury-surface border-t border-luxury-border py-8 text-center text-xs text-luxury-text-muted">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} House of Veldet. All Rights Reserved. Designed for Fine Scent Connoisseurs.</p>
          {contact && (
            <div className="flex space-x-4">
              <a href={contact.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-luxury-gold">Instagram</a>
              <a href={contact.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="hover:text-luxury-gold">Facebook</a>
              <a href={contact.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="hover:text-luxury-gold">Twitter</a>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}