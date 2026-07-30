import React, { useEffect } from "react";

interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  jsonLd?: Record<string, any>;
}

export default function SEO({ title, description, canonical, jsonLd }: SEOProps) {
  useEffect(() => {
    // Set Page Title
    document.title = `${title} | Nishan Cables Industries`;

    // Update Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", description);

    // Update Canonical Link
    const url = canonical || window.location.href;
    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement("link");
      linkCanonical.setAttribute("rel", "canonical");
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute("href", url);

    // Inject or Update JSON-LD Script
    let jsonLdScript = document.getElementById("nishan-jsonld") as HTMLScriptElement;
    if (jsonLdScript) {
      jsonLdScript.remove();
    }

    if (jsonLd) {
      jsonLdScript = document.createElement("script");
      jsonLdScript.id = "nishan-jsonld";
      jsonLdScript.type = "application/ld+json";
      jsonLdScript.innerHTML = JSON.stringify(jsonLd);
      document.head.appendChild(jsonLdScript);
    }

    return () => {
      // Clean up JSON-LD on page leave
      const script = document.getElementById("nishan-jsonld");
      if (script) script.remove();
    };
  }, [title, description, canonical, jsonLd]);

  return null; // Side-effect component only
}