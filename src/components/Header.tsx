import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Search, ShoppingBag, Heart, User, Menu, X, GitCompare, MessageSquare } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";
import { useCompare } from "../context/ComparisonContext";
import { api, Product, Category } from "../services/api";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems } = useCart();
  const { wishlist } = useWishlist();
  const { user, logout } = useAuth();
  const { comparedProducts, setIsOpen: setCompareOpen } = useCompare();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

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

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-luxury-bg/95 backdrop-blur-md border-b border-luxury-border">
      {/* Top Announcement Banner */}
      <div className="bg-luxury-gold text-white text-xs tracking-[0.15em] uppercase py-2 px-4 text-center font-sans font-medium flex justify-center items-center gap-2">
        <span>✨ Complimentary Pakistan-Wide Express Shipping on All Orders ✨</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Left: Hamburger menu for mobile */}
        <div className="flex lg:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-luxury-text hover:text-luxury-gold p-2"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Brand Name */}
        <div className="flex-shrink-0">
          <Link to="/" className="text-3xl font-serif tracking-[0.25em] font-bold text-luxury-text hover:opacity-90">
            VELDET
          </Link>
        </div>

        {/* Middle Navigation (Desktop) */}
        <nav className="hidden lg:flex space-x-8">
          <Link to="/collections" className="text-sm uppercase tracking-widest text-luxury-text hover:text-luxury-gold font-medium transition-colors">
            Collections
          </Link>
          <Link to="/about" className="text-sm uppercase tracking-widest text-luxury-text hover:text-luxury-gold font-medium transition-colors">
            About Us
          </Link>
          <Link to="/contact" className="text-sm uppercase tracking-widest text-luxury-text hover:text-luxury-gold font-medium transition-colors">
            Contact
          </Link>
          <Link to="/faq" className="text-sm uppercase tracking-widest text-luxury-text hover:text-luxury-gold font-medium transition-colors">
            FAQ
          </Link>
          <Link to="/order-tracking" className="text-sm uppercase tracking-widest text-luxury-text hover:text-luxury-gold font-medium transition-colors flex items-center gap-1">
            Track Order
          </Link>
        </nav>

        {/* Right Action Icons */}
        <div className="flex items-center space-x-3 sm:space-x-4">
          {/* Smart Search Bar Toggle */}
          <div ref={searchRef} className="relative">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-luxury-text hover:text-luxury-gold transition-colors"
              aria-label="Search"
            >
              <Search size={22} />
            </button>

            {/* Smart Search Autocomplete Modal/Popover */}
            {searchOpen && (
              <div className="absolute right-0 sm:-right-24 mt-4 w-80 sm:w-96 bg-white border border-luxury-border shadow-xl rounded-md p-4 z-50">
                <input
                  type="text"
                  placeholder="Search Veldet scents, notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-luxury-surface text-luxury-text px-4 py-2 text-sm border border-luxury-border focus:outline-none focus:border-luxury-gold font-sans"
                  autoFocus
                />

                {/* Autocomplete suggestions */}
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
                          className="flex items-center gap-3 py-2 cursor-pointer hover:bg-luxury-surface transition-colors"
                        >
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="w-10 h-12 object-cover"
                          />
                          <div className="flex-grow">
                            <p className="text-sm font-medium font-sans text-luxury-text">{product.name}</p>
                            <p className="text-xs font-serif text-luxury-gold">PKR {product.price.toLocaleString()}</p>
                          </div>
                          <span className="text-xs text-luxury-text-muted px-2 py-0.5 bg-luxury-surface rounded">
                            {product.family}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-luxury-text-muted text-center py-4">No exclusive scent matches found.</p>
                    )}
                  </div>
                )}
                {searchQuery.trim().length <= 1 && (
                  <div className="mt-3">
                    <p className="text-[10px] uppercase tracking-wider text-luxury-text-muted mb-2 font-medium">Suggested Categories</p>
                    <div className="flex flex-wrap gap-2">
                      {categories.slice(0, 4).map(cat => (
                        <Link
                          key={cat.id}
                          to={`/collections/products?category=${cat.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="text-xs px-2 py-1 bg-luxury-surface text-luxury-text hover:bg-luxury-gold hover:text-white transition-colors rounded font-sans"
                        >
                          {cat.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Comparison Drawer Trigger */}
          <button
            onClick={() => setCompareOpen(true)}
            className="p-2 text-luxury-text hover:text-luxury-gold transition-colors relative"
            aria-label="Compare"
          >
            <GitCompare size={22} />
            {comparedProducts.length > 0 && (
              <span className="absolute top-1 right-1 bg-luxury-gold text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {comparedProducts.length}
              </span>
            )}
          </button>

          {/* Wishlist Link */}
          <Link
            to="/wishlist"
            className="p-2 text-luxury-text hover:text-luxury-gold transition-colors relative"
            aria-label="Wishlist"
          >
            <Heart size={22} />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-1 bg-luxury-gold text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Shopping Bag / Cart */}
          <Link
            to="/cart"
            className="p-2 text-luxury-text hover:text-luxury-gold transition-colors relative"
            aria-label="Cart"
          >
            <ShoppingBag size={22} />
            {totalCartQty > 0 && (
              <span className="absolute top-1 right-1 bg-luxury-gold text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {totalCartQty}
              </span>
            )}
          </Link>

          {/* User Account Dropdown */}
          <div ref={userDropdownRef} className="relative">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="p-2 text-luxury-text hover:text-luxury-gold transition-colors"
              aria-label="User account"
            >
              <User size={22} />
            </button>

            {userDropdownOpen && (
              <div className="absolute right-0 mt-4 w-48 bg-white border border-luxury-border shadow-xl rounded-md py-2 z-50">
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-luxury-border">
                      <p className="text-xs text-luxury-text-muted font-sans font-semibold">Logged in as</p>
                      <p className="text-sm font-sans font-medium text-luxury-text truncate">{user.fullName}</p>
                    </div>
                    <Link to="/profile" className="block px-4 py-2 text-sm text-luxury-text hover:bg-luxury-surface font-sans">
                      My Profile
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-luxury-surface font-sans"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" className="block px-4 py-2 text-sm text-luxury-text hover:bg-luxury-surface font-sans">
                      Login
                    </Link>
                    <Link to="/register" className="block px-4 py-2 text-sm text-luxury-text hover:bg-luxury-surface font-sans">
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
            to="/collections"
            className="text-base uppercase tracking-widest text-luxury-text hover:text-luxury-gold font-medium py-2"
          >
            Collections
          </Link>
          <Link
            to="/about"
            className="text-base uppercase tracking-widest text-luxury-text hover:text-luxury-gold font-medium py-2"
          >
            About Us
          </Link>
          <Link
            to="/contact"
            className="text-base uppercase tracking-widest text-luxury-text hover:text-luxury-gold font-medium py-2"
          >
            Contact
          </Link>
          <Link
            to="/faq"
            className="text-base uppercase tracking-widest text-luxury-text hover:text-luxury-gold font-medium py-2"
          >
            FAQ
          </Link>
          <Link
            to="/order-tracking"
            className="text-base uppercase tracking-widest text-luxury-text hover:text-luxury-gold font-medium py-2"
          >
            Track Order
          </Link>
        </div>
      )}
    </header>
  );
}