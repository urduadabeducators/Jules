import React from "react";
import { useNavigate } from "react-router-dom";
import { Compass } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="max-w-md mx-auto text-center py-24 px-4 font-sans space-y-6">
      <div className="w-16 h-16 bg-luxury-surface border border-luxury-border flex items-center justify-center rounded-full mx-auto">
        <Compass size={28} className="text-luxury-gold animate-spin" />
      </div>
      <div className="space-y-2">
        <span className="text-[10px] uppercase tracking-[0.25em] text-luxury-gold font-bold">Error 404</span>
        <h1 className="text-3xl font-serif text-luxury-text font-bold">Olfactory Path Lost</h1>
        <p className="text-sm text-luxury-text-muted leading-relaxed">
          The fine fragrance coordinates or reserves you requested could not be located.
        </p>
      </div>

      <div className="pt-4">
        <button
          onClick={() => navigate("/")}
          className="bg-luxury-text hover:bg-luxury-gold text-white text-xs uppercase tracking-widest font-semibold px-8 py-3.5 transition-colors duration-300"
        >
          Return to Maison Home
        </button>
      </div>
    </div>
  );
}