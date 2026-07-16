import React from "react";
import Header from "./Header";
import Footer from "./Footer";
import ComparisonDrawer from "./ComparisonDrawer";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-luxury-bg text-luxury-text font-sans selection:bg-luxury-gold selection:text-white">
      {/* Dynamic Header */}
      <Header />

      {/* Main Page Area */}
      <main className="flex-grow pt-[120px] pb-16">
        {children}
      </main>

      {/* Product Comparison Drawer */}
      <ComparisonDrawer />

      {/* Elegant Footer */}
      <Footer />
    </div>
  );
}