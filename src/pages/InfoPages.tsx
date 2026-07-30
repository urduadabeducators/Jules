import React, { useState, useEffect } from "react";
import { HelpCircle, Mail, Phone, MapPin, CheckCircle, Clock, Zap, ShieldCheck } from "lucide-react";
import { api, FAQ, ContactInfo } from "../services/api";

export function AboutUs() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans space-y-12 text-white bg-industrial-dark min-h-screen">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.25em] text-industrial-red font-extrabold">THE NISHAN LEGACY</span>
        <h1 className="text-4xl font-serif text-white font-extrabold uppercase">Our Corporate Heritage</h1>
        <div className="w-16 h-1 bg-industrial-red mx-auto mt-4 rounded-full"></div>
      </div>

      <div className="space-y-6 text-xs text-luxury-text-muted leading-relaxed font-semibold">
        <p>
          Founded upon a relentless pursuit of engineering excellence, Nishan Cables Industries is a premier wire & cable manufacturer dedicated entirely to the craft of high-concentration 99.99% pure copper electrical grid and solar solutions. Each cable in our catalog is engineered to withstand extreme load currents and prevent electrical loss.
        </p>
        <p>
          Unlike generic alternatives, we reject sub-standard recycled metals. Every single strand of Nishan Cable is drawn from electrolytic grade copper rods, delivering maximum conductivity and superior thermal resilience. From high-voltage industrial grids to UV-resistant solar panel links, our manufacturing standards are absolutely uncompromising.
        </p>
        <p className="font-serif italic text-industrial-red text-center text-lg py-4 font-bold uppercase tracking-tight">
          "Uninterrupted power distribution is not a luxury; it is the vital foundation of modern infrastructure."
        </p>
        <p>
          Every Nishan Cable drum is certified under ISO 9001:2015 management and BS/IEC international guidelines. Wrapped in heavy-duty weatherproof materials and validated with handwritten certificates of conformance and holographic security seals, our cables are ready for lifelong deployment in extreme environments.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
        <img
          src="https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&w=800&q=80"
          alt="Electrolytic copper rods"
          className="w-full h-80 object-cover border border-industrial-border rounded-lg opacity-80"
        />
        <img
          src="https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80"
          alt="Heavy duty cable drums"
          className="w-full h-80 object-cover border border-industrial-border rounded-lg opacity-80"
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans space-y-12 text-white bg-industrial-dark min-h-screen">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.25em] text-industrial-red font-extrabold">B2B procurement desk</span>
        <h1 className="text-4xl font-serif text-white font-extrabold uppercase">Contact Our Sales Engineers</h1>
        <div className="w-16 h-1 bg-industrial-red mx-auto mt-4 rounded-full"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Contact Form */}
        <div className="border border-industrial-border p-6 sm:p-8 bg-[#151922] space-y-6 rounded-xl shadow-2xl">
          <h3 className="text-base font-serif font-extrabold uppercase text-white pb-2 border-b border-industrial-border">Wholesale Procurement Inquiries</h3>
          {submitted ? (
            <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 text-xs p-4 rounded font-bold flex items-center gap-2">
              <CheckCircle size={16} />
              Your specifications have been logged on our engineering desk. A sales engineer will follow up within 4 hours.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-luxury-text-muted font-bold mb-1 uppercase tracking-wider text-[10px]">Contact Person Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#0F141C] border border-industrial-border p-3.5 focus:outline-none focus:border-industrial-red text-white rounded"
                  placeholder="e.g. Faisal Mahmood"
                />
              </div>
              <div>
                <label className="block text-luxury-text-muted font-bold mb-1 uppercase tracking-wider text-[10px]">Corporate Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0F141C] border border-industrial-border p-3.5 focus:outline-none focus:border-industrial-red text-white rounded"
                  placeholder="e.g. procurement@industry.pk"
                />
              </div>
              <div>
                <label className="block text-luxury-text-muted font-bold mb-1 uppercase tracking-wider text-[10px]">Required Cable Specifications</label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-[#0F141C] border border-industrial-border p-3.5 focus:outline-none focus:border-industrial-red text-white rounded"
                  placeholder="Specify wire gauge, core count, insulation compound, standards required..."
                ></textarea>
              </div>
              <button
                type="submit"
                className="bg-industrial-red hover:bg-industrial-red-hover text-white text-xs uppercase tracking-widest font-extrabold py-3.5 px-6 transition-colors rounded"
              >
                Submit Procurement Inquiry
              </button>
            </form>
          )}
        </div>

        {/* Corporate coordinates */}
        {contact && (
          <div className="border border-industrial-border p-6 sm:p-8 bg-[#151922] space-y-6 text-xs text-luxury-text-muted leading-relaxed rounded-xl shadow-2xl">
            <h3 className="text-base font-serif font-extrabold uppercase text-white pb-2 border-b border-industrial-border">HQ Coordinates</h3>

            <div className="space-y-4 font-semibold">
              <div className="flex items-start gap-3">
                <MapPin size={18} className="text-industrial-red flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white uppercase tracking-wider mb-0.5">Manufacturing Facility</h4>
                  <p>{contact.address}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={18} className="text-industrial-red flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white uppercase tracking-wider mb-0.5">Corporate Phone</h4>
                  <p>{contact.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail size={18} className="text-industrial-red flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white uppercase tracking-wider mb-0.5">Corporate Email</h4>
                  <p>{contact.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-industrial-border pt-4">
                <Clock size={18} className="text-industrial-red flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white uppercase tracking-wider mb-0.5">Operating Hours</h4>
                  <p>Monday - Saturday: 09:00 AM - 06:00 PM PKT</p>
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
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans space-y-12 text-white bg-industrial-dark min-h-screen">
      <div className="text-center space-y-2">
        <span className="text-xs uppercase tracking-[0.25em] text-industrial-red font-extrabold">Frequently Asked Questions</span>
        <h1 className="text-4xl font-serif text-white font-extrabold uppercase tracking-tight">FAQ</h1>
        <div className="w-16 h-1 bg-industrial-red mx-auto mt-4 rounded-full"></div>
      </div>

      <div className="space-y-4">
        {faqs.map(faq => {
          const isExpanded = expandedId === faq.id;
          return (
            <div key={faq.id} className="border border-industrial-border bg-[#151922] rounded-lg overflow-hidden shadow-xl">
              <button
                onClick={() => toggleExpand(faq.id)}
                className="w-full text-left px-5 py-4 flex items-center justify-between font-sans text-sm font-extrabold text-white hover:text-industrial-red"
              >
                <span>{faq.question}</span>
                <HelpCircle size={16} className={`text-industrial-red transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} />
              </button>
              {isExpanded && (
                <div className="px-5 pb-5 pt-2 text-xs text-luxury-text-muted leading-relaxed border-t border-industrial-border bg-[#0F141C] animate-fade-in font-semibold">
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