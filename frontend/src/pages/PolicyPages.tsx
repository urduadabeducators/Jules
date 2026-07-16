import React, { useState, useEffect } from "react";
import { ShieldCheck, FileText, RotateCcw, Truck } from "lucide-react";
import { api, PolicyData } from "../services/api";

interface PolicyContainerProps {
  policyType: "privacy" | "terms" | "return" | "shipping";
}

function PolicyPage({ policyType }: PolicyContainerProps) {
  const [policy, setPolicy] = useState<PolicyData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getPolicy(policyType)
      .then(setPolicy)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [policyType]);

  const getIcon = () => {
    switch (policyType) {
      case "privacy": return <ShieldCheck size={40} className="text-luxury-gold" />;
      case "terms": return <FileText size={40} className="text-luxury-gold" />;
      case "return": return <RotateCcw size={40} className="text-luxury-gold" />;
      case "shipping": return <Truck size={40} className="text-luxury-gold" />;
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-sm text-luxury-text-muted animate-pulse">
        Retrieving official policy ledger...
      </div>
    );
  }

  if (!policy) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 font-sans space-y-8">
      <div className="text-center flex flex-col items-center space-y-3">
        {getIcon()}
        <h1 className="text-3xl font-serif text-luxury-text font-bold">{policy.title}</h1>
        <p className="text-xs text-luxury-text-muted">Last Updated: {policy.lastUpdated}</p>
        <div className="w-12 h-[1px] bg-luxury-gold mx-auto mt-4"></div>
      </div>

      <div className="bg-white border border-luxury-border p-6 sm:p-10 text-sm text-luxury-text-muted leading-relaxed whitespace-pre-line space-y-4">
        {policy.content}
      </div>
    </div>
  );
}

export function PrivacyPolicy() {
  return <PolicyPage policyType="privacy" />;
}

export function TermsConditions() {
  return <PolicyPage policyType="terms" />;
}

export function ReturnPolicy() {
  return <PolicyPage policyType="return" />;
}

export function ShippingPolicy() {
  return <PolicyPage policyType="shipping" />;
}