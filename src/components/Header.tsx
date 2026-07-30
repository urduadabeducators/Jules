import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Search, ShoppingBag, Heart, User, Menu, X, GitCompare, Sun, Moon, Zap, Mail, Phone, MapPin } from "lucide-react";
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
    alert("Nishan Cables signature dark industrial grid theme is locked for prime high-contrast visibility.");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#0F141C]/95 backdrop-blur-md border-b border-industrial-border">
      {/* Top Enterprise Quick Contact Sticky Header */}
      <div className="bg-industrial-red text-white text-[10px] tracking-[0.1em] uppercase py-2 px-4 font-sans font-bold border-b border-industrial-border">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-6">
            <span className="flex items-center gap-1.5">
              <Mail size={12} className="text-white" />
              info@nishancables.pk
            </span>
            <span className="flex items-center gap-1.5">
              <Phone size={12} className="text-white" />
              +92 42 37375678
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin size={12} className="text-white" />
              Kot Lakhpat, Lahore, Pakistan
            </span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-white font-extrabold">
            <span>✨ 99.99% PURE COPPER CERTIFIED ✨</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Left: Hamburger menu for mobile */}
        <div className="flex lg:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-white hover:text-industrial-red p-2"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Brand Logo with Custom Scalable High-Res SVG Emblem */}
        <div className="flex-shrink-0">
          <Link to="/" className="flex items-center gap-3 hover:opacity-95">
            <svg className="w-10 h-10 flex-shrink-0" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Shield emblem */}
              <path d="M50 5 L90 25 L90 65 L50 95 L10 65 L10 25 Z" fill="#E31E24" stroke="#FFD700" strokeWidth="4" />
              {/* Lightning Bolt */}
              <path d="M55 20 L30 52 L52 52 L40 80 L70 42 L48 42 Z" fill="#FFD700" stroke="#000000" strokeWidth="1.5" />
            </svg>
            <div className="flex flex-col">
              <span className="text-lg font-serif tracking-[0.1em] font-extrabold text-white leading-tight">
                NISHAN CABLES
              </span>
              <span className="text-[9px] font-sans tracking-[0.3em] uppercase text-amber-400 font-extrabold">
                INDUSTRIES
              </span>
            </div>
          </Link>
        </div>

        {/* Middle Navigation */}
        <nav className="hidden lg:flex space-x-8">
          <Link to="/collections/products" className="text-[11px] uppercase tracking-[0.15em] text-white hover:text-industrial-red font-extrabold transition-colors">
            CABLE CATALOG
          </Link>
          <Link to="/order-tracking" className="text-[11px] uppercase tracking-[0.15em] text-white hover:text-industrial-red font-extrabold transition-colors">
            TRACK SHIPMENT
          </Link>
          <Link to="/profile" className="text-[11px] uppercase tracking-[0.15em] text-white hover:text-industrial-red font-extrabold transition-colors">
            PARTNER DASHBOARD
          </Link>
        </nav>

        {/* Right Action Icons */}
        <div className="flex items-center space-x-2 sm:space-x-3.5">
          {/* Smart Search Bar Toggle */}
          <div ref={searchRef} className="relative">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-white hover:text-industrial-red transition-colors"
              aria-label="Search"
            >
              <Search size={20} />
            </button>

            {/* Autocomplete */}
            {searchOpen && (
              <div className="absolute right-0 mt-4 w-80 sm:w-96 bg-[#151922] border border-industrial-border shadow-2xl rounded-md p-4 z-50">
                <input
                  type="text"
                  placeholder="Search cables by spec, area, core, voltage..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-[#0F141C] text-white px-4 py-2.5 text-xs border border-industrial-border focus:outline-none focus:border-industrial-red rounded"
                  autoFocus
                />

                {searchQuery.trim().length > 1 && (
                  <div className="mt-4 max-h-60 overflow-y-auto divide-y divide-industrial-border">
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
                            className="w-10 h-10 object-cover border border-industrial-border rounded"
                          />
                          <div className="flex-grow">
                            <p className="text-xs font-semibold text-white">{product.name}</p>
                            <p className="text-[10px] font-sans text-industrial-red">PKR {product.price.toLocaleString()}</p>
                          </div>
                          <span className="text-[9px] text-luxury-text-muted px-2 py-0.5 bg-black rounded font-mono font-bold">
                            {product.family}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-luxury-text-muted text-center py-4">No matching cable specification found.</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Dark / Light Toggle */}
          <button
            onClick={handleToggleTheme}
            className="p-2 text-white hover:text-industrial-red transition-colors"
            aria-label="Toggle Theme"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Comparison Drawer Trigger */}
          <button
            onClick={() => setCompareOpen(true)}
            className="p-2 text-white hover:text-industrial-red transition-colors relative"
            aria-label="Compare"
          >
            <GitCompare size={20} />
            {comparedProducts.length > 0 && (
              <span className="absolute top-1 right-1 bg-industrial-red text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {comparedProducts.length}
              </span>
            )}
          </button>

          {/* Wishlist Link */}
          <Link
            to="/wishlist"
            className="p-2 text-white hover:text-industrial-red transition-colors relative"
            aria-label="Wishlist"
          >
            <Heart size={20} />
            {wishlist.length > 0 && (
              <span className="absolute top-1 right-1 bg-industrial-red text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* Shopping Bag / Cart */}
          <Link
            to="/cart"
            className="p-2 text-white hover:text-industrial-red transition-colors relative"
            aria-label="Cart"
          >
            <ShoppingBag size={20} />
            {totalCartQty > 0 && (
              <span className="absolute top-1 right-1 bg-industrial-red text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {totalCartQty}
              </span>
            )}
          </Link>

          {/* User Account */}
          <div ref={userDropdownRef} className="relative">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="p-2 text-white hover:text-industrial-red transition-colors"
              aria-label="User account"
            >
              <User size={20} />
            </button>

            {userDropdownOpen && (
              <div className="absolute right-0 mt-4 w-48 bg-[#151922] border border-industrial-border shadow-2xl rounded-md py-2 z-50">
                {user ? (
                  <>
                    <div className="px-4 py-2 border-b border-industrial-border">
                      <p className="text-[10px] text-luxury-text-muted font-sans font-bold">Logged in as</p>
                      <p className="text-xs font-sans font-medium text-white truncate">{user.fullName}</p>
                    </div>
                    <Link to="/profile" className="block px-4 py-2 text-xs text-white hover:bg-black/50 font-sans">
                      Partner Dashboard
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      className="w-full text-left block px-4 py-2 text-xs text-industrial-red hover:bg-black/50 font-sans font-bold"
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
        <div className="lg:hidden absolute top-full left-0 right-0 bg-[#0F141C] border-b border-industrial-border shadow-lg p-6 flex flex-col space-y-4">
          <Link
            to="/collections/products"
            className="text-xs uppercase tracking-widest text-white hover:text-industrial-red font-medium py-2"
          >
            CABLE CATALOG
          </Link>
          <Link
            to="/order-tracking"
            className="text-xs uppercase tracking-widest text-white hover:text-industrial-red font-medium py-2"
          >
            TRACK SHIPMENT
          </Link>
          <Link
            to="/profile"
            className="text-xs uppercase tracking-widest text-white hover:text-industrial-red font-medium py-2"
          >
            PARTNER DASHBOARD
          </Link>
        </div>
      )}
    </header>
  );
}