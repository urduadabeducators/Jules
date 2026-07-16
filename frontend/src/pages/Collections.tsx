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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 font-sans">
      <div className="text-center max-w-xl mx-auto mb-16">
        <span className="text-xs uppercase tracking-[0.2em] text-luxury-gold font-semibold">House of Veldet Anthologies</span>
        <h1 className="text-4xl font-serif text-luxury-text mt-2 mb-4">Scent Anthologies</h1>
        <p className="text-sm text-luxury-text-muted leading-relaxed">
          Each anthology presents a conceptual alignment of rare absolute essences designed around deep thematic narratives. Crafted in limited batches.
        </p>
        <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-6"></div>
      </div>

      <div className="space-y-16">
        {collections.map((col, idx) => (
          <div
            key={col.id}
            className={`flex flex-col lg:flex-row gap-10 items-center justify-between border border-luxury-border/50 p-6 sm:p-10 bg-white/40 ${
              idx % 2 === 1 ? "lg:flex-row-reverse" : ""
            }`}
          >
            {/* Visual preview */}
            <div className="w-full lg:w-1/2 h-[400px] overflow-hidden border border-luxury-border">
              <img
                src={col.imageUrl}
                alt={col.name}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>

            {/* Context */}
            <div className="w-full lg:w-1/2 space-y-6">
              <span className="text-xs uppercase tracking-widest text-luxury-gold font-bold">Anthology Vol. 0{idx + 1}</span>
              <h2 className="text-3xl font-serif text-luxury-text">{col.name}</h2>
              <p className="text-sm text-luxury-text-muted leading-relaxed">{col.description}</p>

              <div className="pt-4 border-t border-luxury-border/40">
                <Link
                  to={`/collections/products?collection=${col.slug}`}
                  className="inline-flex items-center gap-2 bg-luxury-text hover:bg-luxury-gold text-white px-6 py-3.5 text-xs uppercase tracking-widest font-semibold transition-colors"
                >
                  View Formulary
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