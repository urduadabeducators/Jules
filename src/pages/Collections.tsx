import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { api, Collection } from "../services/api";

export default function Collections() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getCollections()
      .then(setCollections)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-sm text-luxury-text-muted animate-pulse">
        Unveiling collections...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans text-white bg-industrial-dark min-h-screen">
      <div className="text-center max-w-xl mx-auto mb-16">
        <span className="text-xs uppercase tracking-[0.2em] text-industrial-red font-extrabold">Nishan Cables Portfolios</span>
        <h1 className="text-4xl font-serif text-white mt-2 mb-4 font-extrabold uppercase tracking-tight">Cable Collections</h1>
        <p className="text-xs text-luxury-text-muted leading-relaxed font-semibold">
          Explore our certified B2B and B2C product segments, manufactured using exclusively 99.99% pure electrolytic grade copper.
        </p>
        <div className="w-16 h-1 bg-industrial-red mx-auto mt-6 rounded-full"></div>
      </div>

      <div className="space-y-16">
        {collections.map((col, idx) => (
          <div
            key={col.id}
            className={`flex flex-col lg:flex-row gap-10 items-center justify-between border border-industrial-border p-6 sm:p-10 bg-[#151922] rounded-xl shadow-2xl ${
              idx % 2 === 1 ? "lg:flex-row-reverse" : ""
            }`}
          >
            {/* Visual preview */}
            <div className="w-full lg:w-1/2 h-[350px] overflow-hidden border border-industrial-border rounded-lg">
              <img
                src={col.imageUrl}
                alt={col.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700 opacity-80"
              />
            </div>

            {/* Context */}
            <div className="w-full lg:w-1/2 space-y-6">
              <span className="text-xs uppercase tracking-widest text-industrial-red font-extrabold">Portfolio Vol. 0{idx + 1}</span>
              <h2 className="text-2xl font-serif font-extrabold uppercase tracking-tight text-white">{col.name}</h2>
              <p className="text-xs text-luxury-text-muted leading-relaxed font-semibold">{col.description}</p>

              <div className="pt-4 border-t border-industrial-border">
                <Link
                  to={`/collections/products?collection=${col.slug}`}
                  className="inline-flex items-center gap-2 bg-industrial-red hover:bg-industrial-red-hover text-white px-6 py-3.5 text-xs uppercase tracking-widest font-extrabold transition-colors rounded"
                >
                  View Specifications
                  <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}