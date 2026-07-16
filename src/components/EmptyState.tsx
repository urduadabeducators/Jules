import React from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  actionLink?: string;
}

export default function EmptyState({
  title,
  description,
  actionText = "Continue Browsing",
  actionLink = "/collections"
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 px-4">
      <div className="w-16 h-16 bg-luxury-surface border border-luxury-border flex items-center justify-center rounded-full mb-6">
        <Sparkles size={28} className="text-luxury-gold" />
      </div>
      <h3 className="text-2xl font-serif text-luxury-text font-semibold mb-2">{title}</h3>
      <p className="text-sm font-sans text-luxury-text-muted max-w-md mb-8 leading-relaxed">
        {description}
      </p>
      {actionText && (
        <Link
          to={actionLink}
          className="bg-luxury-text hover:bg-luxury-gold text-white text-xs uppercase tracking-widest font-semibold px-8 py-3.5 transition-colors duration-300"
        >
          {actionText}
        </Link>
      )}
    </div>
  );
}