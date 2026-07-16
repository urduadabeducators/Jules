import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Search, ShoppingBag, Heart, User, Menu, X, GitCompare, Sun, Moon } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import { useCompare } from "../context/ComparisonContext";
import { api, Product, Category } from "../services/api";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, setCartDrawerOpen } = useCart();
  const { wishlist } = useWishlist();
  const { user, logout } = useAuth();
  const { comparedProducts, setIsOpen: setCompareOpen } = useCompare();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const searchRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Close menus on page navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchOpen(false);
    setUserDropdownOpen(false);
    setSearchQuery("");
  }, [location.pathname]);

  // Fetch dynamic categories
  useEffect(() => {
    api.getCategories().then(setCategories).catch(console.error);
  }, []);

  // Real-time search autocomplete
  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      api.getProducts()
        .then(products => {
          const filtered = products.filter(p =>
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.family.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.topNotes.some(note => note.toLowerCase().includes(searchQuery.toLowerCase()))
          );
          setSearchResults(filtered);
        })
        .catch(console.error);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  // Click outside listeners
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const totalCartQty = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const handleToggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    // Simple alert notifying that dark mode is enforced in production for dark luxury themes
    alert("Dark luxury mode is officially locked for Veldet to maintain the timless near-black aesthetic.");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-luxury-bg/95 backdrop-blur-md border-b border-luxury-border">
      {/* Top Announcement Banner */}
      <div className="bg-luxury-gold text-black text-[10px] tracking-[0.2em] uppercase py-2.5 px-4 text-center font-sans font-bold flex justify-center items-center gap-2">
        <span>✨ Complentary Pakistan-Wide Express Shipping on All Orders ✨</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Left: Hamburger menu for mobile */}
        <div className="flex lg:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-white hover:text-luxury-gold p-2"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Brand Name with Distinctive Gold Dot */}
        <div className="flex-shrink-0">
          <Link to="/" className="text-2xl font-serif tracking-[0.2em] font-bold text-white hover:opacity-90 flex items-center">
            VELDET<span className="text-luxury-gold ml-1 font-sans">•</span>
          </Link>
        </div>

        {/* Middle Navigation (Centered as requested: COLLECTION, TRACK ORDER, DASHBOARD) */}
        <nav className="hidden lg:flex space-x-10">
          <Link to="/collections/products" className="text-xs uppercase tracking-[0.2em] text-white hover:text-luxury-gold font-semibold transition-colors">
            COLLECTION
          </Link>
          <Link to="/order-tracking" className="text-xs uppercase tracking-[0.2em] text-white hover:text-luxury-gold font-semibold transition-colors">
            TRACK ORDER
          </Link>
          <Link to="/profile" className="text-xs uppercase tracking-[0.2em] text-white hover:text-luxury-gold font-semibold transition-colors">
            DASHBOARD
          </Link>
        </nav>

        {/* Right Action Icons */}
        <div className="flex items-center space-x-2 sm:space-x-3.5">
          {/* Smart Search Bar Toggle */}
          <div ref={searchRef} className="relative">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-white hover:text-luxury-gold transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>

            {/* Autocomplete */}
            {searchOpen && (
              <div className="absolute right-0 mt-4 w-80 sm:w-96 bg-luxury-surface border border-luxury-border shadow-2xl rounded-md p-4 z-50">
                <input
                  type="text"
                  placeholder="Search perfumes by name, category, olfactory notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-black text-white px-4 py-2.5 text-xs border border-luxury-border focus:outline-none focus:border-luxury-gold"
                  autoFocus
                />

                {searchQuery.trim().length > 1 && (
                  <div className="mt-4 max-h-60 overflow-y-auto divide-y divide-luxury-border">
                    {searchResults.length > 0 ? (
                      searchResults.map(product => (
                        <div
                          key={product.id}
                          onClick={() => {
                            navigate(`/product/${product.slug}`);
                            setSearchOpen(false);
                          }}
                          className="flex items-center gap-3 py-2.5 cursor-pointer hover:bg-black/50 transition-colors"
                        >
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-10 h-12 object-cover border border-luxury-border/60"
                          />
                          <div className="flex-grow">
                            <p className="text-xs font-semibold text-white">{product.name}</p>
                            <p className="text-[10px] font-sans text-luxury-gold">PKR {product.price.toLocaleString()}</p>
                          </div>
                          <span className="text-[9px] text-luxury-text-muted px-2 py-0.5 bg-black rounded font-mono">
                            {product.family}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-luxury-text-muted text-center py-4">No exclusive scent matches found.</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Dark / Light Toggle */}
          <button
            onClick={handleToggleTheme}
            className="p-2 text-white hover:text-luxury-gold transition-colors"
            aria-label="Toggle Theme"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Comparison Drawer Trigger */}
          <button
            onClick={() => setCompareOpen(true)}
            className="p-2 text-white hover:text-luxury-gold transition-colors relative"
            aria-label="Compare"
          >
            <GitCompare size={20} />
            {comparedProducts.length > 0 && (
              <span className="absolute top-1 right-1 bg-luxury-gold text-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {comparedProducts.length}
              </span>
            )}
          </button>

          {/* Wishlist Link */}
          <Link
            to="/wishlist"
            className="p-2 text-white hover:text-luxury-gold transition-colors relative"
            aria-label="Wishlist"
          >
            <Heart size={20} />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-1 bg-luxury-gold text-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Shopping Bag / Cart */}
          <button
            onClick={() => setCartDrawerOpen(true)}
            className="p-2 text-white hover:text-luxury-gold transition-colors relative"
            aria-label="Cart"
          >
            <ShoppingBag size={20} />
            {totalCartQty > 0 && (
              <span className="absolute top-1 right-1 bg-luxury-gold text-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {totalCartQty}
              </span>
            )}
          </button>

          {/* User Account */}
          <div ref={userDropdownRef} className="relative">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="p-2 text-white hover:text-luxury-gold transition-colors"
              aria-label="User account"
            >
              <User size={20} />
            </button>

            {userDropdownOpen && (
              <div className="absolute right-0 mt-4 w-48 bg-luxury-surface border border-luxury-border shadow-2xl rounded-md py-2 z-50">
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-luxury-border">
                      <p className="text-[10px] text-luxury-text-muted font-sans font-semibold">Logged in as</p>
                      <p className="text-xs font-sans font-medium text-white truncate">{user.fullName}</p>
                    </div>
                    <Link to="/profile" className="block px-4 py-2 text-xs text-white hover:bg-black/50 font-sans">
                      My Dashboard
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left block px-4 py-2 text-xs text-red-400 hover:bg-black/50 font-sans"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="block px-4 py-2 text-xs text-white hover:bg-black/50 font-sans">
                      Login
                    </Link>
                    <Link to="/register" className="block px-4 py-2 text-xs text-white hover:bg-black/50 font-sans">
                      Register
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-luxury-bg border-b border-luxury-border shadow-lg p-6 flex flex-col space-y-4">
          <Link
            to="/collections/products"
            className="text-xs uppercase tracking-widest text-white hover:text-luxury-gold font-medium py-2"
          >
            COLLECTION
          </Link>
          <Link
            to="/order-tracking"
            className="text-xs uppercase tracking-widest text-white hover:text-luxury-gold font-medium py-2"
          >
            TRACK ORDER
          </Link>
          <Link
            to="/profile"
            className="text-xs uppercase tracking-widest text-white hover:text-luxury-gold font-medium py-2"
          >
            DASHBOARD
          </Link>
        </div>
      )}
    </header>
  );
}