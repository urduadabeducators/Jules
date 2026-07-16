import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Providers
import { AuthProvider, useAuth } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { WishlistProvider } from "./context/WishlistContext";
import { ComparisonProvider } from "./context/ComparisonContext";

// Shell Layout
import Layout from "./components/Layout";

// Pages
import Home from "./pages/Home";
import Collections from "./pages/Collections";
import ProductListing from "./pages/ProductListing";
import ProductDetails from "./pages/ProductDetails";
import Wishlist from "./pages/Wishlist";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderConfirmation from "./pages/OrderConfirmation";
import OrderTracking from "./pages/OrderTracking";
import Profile from "./pages/Profile";
import { Login, Register, ForgotPassword, ResetPassword } from "./pages/AuthPages";
import { AboutUs, Contact, FAQPage } from "./pages/InfoPages";
import { PrivacyPolicy, TermsConditions, ReturnPolicy, ShippingPolicy } from "./pages/PolicyPages";
import NotFound from "./pages/NotFound";

// SECURE ROUTE GUARDS: Protect private pages from manual path-hacking
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-luxury-bg text-white font-sans">
        <p className="text-xs uppercase tracking-widest text-luxury-gold animate-pulse">Checking credentials...</p>
      </div>
    );
  }

  // Securely redirect non-logged-in users back to the login page
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WishlistProvider>
          <ComparisonProvider>
            <BrowserRouter>
              <Layout>
                <Routes>
                  {/* Core Customer Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/collections" element={<Collections />} />
                  <Route path="/collections/products" element={<ProductListing />} />
                  <Route path="/product/:slug" element={<ProductDetails />} />

                  {/* Shopping Features */}
                  <Route path="/wishlist" element={<Wishlist />} />
                  <Route path="/cart" element={<Cart />} />

                  {/* Protected Checkout */}
                  <Route
                    path="/checkout"
                    element={
                      <ProtectedRoute>
                        <Checkout />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/order-confirmation" element={<OrderConfirmation />} />

                  {/* Protected Tracking */}
                  <Route
                    path="/order-tracking"
                    element={
                      <ProtectedRoute>
                        <OrderTracking />
                      </ProtectedRoute>
                    }
                  />

                  {/* Protected User private dashboard portal */}
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    }
                  />

                  {/* Auth pages */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/reset-password" element={<ResetPassword />} />

                  {/* Studio Info pages */}
                  <Route path="/about" element={<AboutUs />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/faq" element={<FAQPage />} />

                  {/* Maison Policies */}
                  <Route path="/policies/privacy" element={<PrivacyPolicy />} />
                  <Route path="/policies/terms" element={<TermsConditions />} />
                  <Route path="/policies/return" element={<ReturnPolicy />} />
                  <Route path="/policies/shipping" element={<ShippingPolicy />} />

                  {/* Fallbacks */}
                  <Route path="/404" element={<NotFound />} />
                  <Route path="*" element={<Navigate to="/404" replace />} />
                </Routes>
              </Layout>
            </BrowserRouter>
          </ComparisonProvider>
        </WishlistProvider>
      </CartProvider>
    </AuthProvider>
  );
}