import React, { useState, useEffect } from "react";
import { HelpCircle, Mail, Phone, MapPin, CheckCircle, Clock } from "lucide-react";
import { api, FAQ, ContactInfo } from "../services/api";

export function AboutUs() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans space-y-12">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-bold">The House of Veldet</span>
        <h1 className="text-4xl font-serif text-luxury-text font-bold">Our Scent Heritage</h1>
        <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
      </div>

      <div className="space-y-6 text-sm text-luxury-text-muted leading-relaxed">
        <p>
          Founded upon a relentless pursuit of aromatic perfection, Veldet is a premium perfume maison dedicated entirely to the craft of high-concentration Extraits de Parfum. Each formulation in our library is engineered for the true scent connoisseur, celebrating authentic Cambodi Oud, deep French florals, and warm spice dynamics.
        </p>
        <p>
          Unlike mass-market alternatives, we reject diluted mixtures. Every bottle of Veldet holds between 20% to 35% pure, natural absolute oils sourced from sustainable sustainable partners worldwide. From hand-picked Turkish roses in the Isparta valleys to deep, aged Agarwood resins in ancient forests, our sourcing protocols are uncompromising.
        </p>
        <p className="font-serif italic text-luxury-gold text-center text-lg py-4">
          "A signature scent is not merely a cosmetic accessory; it is an invisible, majestic architecture."
        </p>
        <p>
          Each Veldet flacon is crafted with heavy, optical-grade crystal glass, crowned with solid weighted caps, and wrapped manually in signature box linings. Finally, every package leaves our Karachi atelier validated with a handwritten certificate of formulary and sealed with the House wax crest.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
        <img
          src="https://images.unsplash.com/photo-1615655404745-a10c24ac2ac1?auto=format&fit=crop&w=800&q=80"
          alt="Aromatic oils"
          className="w-full h-80 object-cover border border-luxury-border"
        />
        <img
          src="https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80"
          alt="Luxury flacon"
          className="w-full h-80 object-cover border border-luxury-border"
        />
      </div>
    </div>
  );
}

export function Contact() {
  const [contact, setContact] = useState<ContactInfo | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api.getContactInfo().then(setContact).catch(console.error);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && email.trim() && message.trim()) {
      setSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans space-y-12">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-bold">Concierge Client Service</span>
        <h1 className="text-4xl font-serif text-luxury-text font-bold">Contact Our Atelier</h1>
        <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Contact Form */}
        <div className="border border-luxury-border p-6 sm:p-8 bg-white space-y-6">
          <h3 className="text-base font-serif font-bold text-luxury-text pb-2 border-b border-luxury-border/60">Concierge Inquiries</h3>
          {submitted ? (
            <div className="bg-green-50 border border-green-200 text-green-800 text-xs p-4 rounded font-semibold flex items-center gap-2">
              <CheckCircle size={16} />
              Your message was delivered to our concierge desk. We will respond within 4 business hours.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-luxury-text-muted font-medium mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold"
                  placeholder="e.g. Ahmad Raza"
                />
              </div>
              <div>
                <label className="block text-luxury-text-muted font-medium mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold"
                  placeholder="e.g. ahmad@gmail.com"
                />
              </div>
              <div>
                <label className="block text-luxury-text-muted font-medium mb-1">How can we assist you?</label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-white border border-luxury-border p-3 focus:outline-none focus:border-luxury-gold"
                  placeholder="Inquire about custom notes, delivery updates, corporate gifting..."
                ></textarea>
              </div>
              <button
                type="submit"
                className="bg-luxury-text hover:bg-luxury-gold text-white text-xs uppercase tracking-widest font-bold py-3.5 px-6 transition-colors"
              >
                Submit Scent Inquiry
              </button>
            </form>
          )}
        </div>

        {/* Studio Info Details */}
        {contact && (
          <div className="border border-luxury-border p-6 sm:p-8 bg-luxury-surface space-y-6 text-xs text-luxury-text-muted leading-relaxed">
            <h3 className="text-base font-serif font-bold text-luxury-text pb-2 border-b border-luxury-border/60">Atelier Coordinates</h3>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-luxury-gold flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-luxury-text uppercase tracking-wider mb-0.5">Physical Salon</h4>
                  <p>{contact.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={18} className="text-luxury-gold flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-luxury-text uppercase tracking-wider mb-0.5">Concierge Phone</h4>
                  <p>{contact.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail size={18} className="text-luxury-gold flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-luxury-text uppercase tracking-wider mb-0.5">Digital Inquiries</h4>
                  <p>{contact.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-luxury-border/60 pt-4">
                <Clock size={18} className="text-luxury-gold flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-luxury-text uppercase tracking-wider mb-0.5">Operating Hours</h4>
                  <p>Monday - Saturday: 11:00 AM - 9:00 PM PKT</p>
                  <p>Sunday: Closed</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function FAQPage() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | number | null>(null);

  useEffect(() => {
    api.getFAQs()
      .then(setFaqs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const toggleExpand = (id: string | number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-luxury-text-muted animate-pulse">
        Fetching FAQ records...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans space-y-12">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.25em] text-luxury-gold font-bold">Frequently Asked Questions</span>
        <h1 className="text-4xl font-serif text-luxury-text font-bold font-serif">Maison FAQ</h1>
        <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
      </div>

      <div className="space-y-4">
        {faqs.map(faq => {
          const isExpanded = expandedId === faq.id;
          return (
            <div key={faq.id} className="border border-luxury-border bg-white">
              <button
                onClick={() => toggleExpand(faq.id)}
                className="w-full text-left px-5 py-4 flex items-center justify-between font-sans text-sm font-semibold text-luxury-text hover:text-luxury-gold"
              >
                <span>{faq.question}</span>
                <HelpCircle size={16} className={`text-luxury-gold transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} />
              </button>
              {isExpanded && (
                <div className="px-5 pb-5 pt-1 text-xs text-luxury-text-muted leading-relaxed border-t border-luxury-border/40 bg-luxury-surface animate-fade-in">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}