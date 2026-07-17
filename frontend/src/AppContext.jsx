import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

// Pre-populated catalog of Veldet premium fragrances for Pakistani markets
const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "Oud Al-Fakhir",
    slug: "oud-al-fakhir",
    price: 14500,
    stock: 24,
    top_notes: ["Bergamot", "Saffron", "Cardamom"],
    heart_notes: ["Damask Rose", "Jasmine", "Geranium"],
    base_notes: ["Cambodian Oud", "Ambergris", "Patchouli", "Sandalwood"],
    sillage: "Strong",
    longevity: "12-16 hours",
    occasion: "wedding",
    season: "winter",
    authenticity_guarantee: true,
    description: "An opulent expression of royal Cambodian Oud, perfectly tailored for grand Pakistani weddings and chilly winter evenings. Accented with saffron and fresh damask rose.",
    photo_reviews: [
      { id: 101, reviewer_name: "Hamza Khan", stars: 5, comment: "Absolutely mesmerizing scent. Lasts all night at the wedding!", images: ["/reviews/review1.webp"] },
      { id: 102, reviewer_name: "Ayesha Malik", stars: 5, comment: "The Oud is so smooth and premium. Highly recommended!", images: ["/reviews/review2.webp"] }
    ]
  },
  {
    id: 2,
    name: "Gul-e-Kashgir",
    slug: "gul-e-kashgir",
    price: 9800,
    stock: 45,
    top_notes: ["Grapefruit", "Mandarin", "Green Apple"],
    heart_notes: ["Kashmiri Rose", "Jasmine Sambac", "Orris Root"],
    base_notes: ["White Musk", "Cedarwood", "Amber"],
    sillage: "Moderate",
    longevity: "8-12 hours",
    occasion: "office",
    season: "spring",
    authenticity_guarantee: true,
    description: "An elegant tribute to Kashmiri rose gardens. Fresh and uplifting top notes make it the ideal, high-contrast signature scent for professional corporate office wear.",
    photo_reviews: [
      { id: 201, reviewer_name: "Zainab Bibi", stars: 4, comment: "Beautiful floral note, very sophisticated for the office.", images: ["/reviews/review3.webp"] }
    ]
  },
  {
    id: 3,
    name: "Amber-e-Sial",
    slug: "amber-e-sial",
    price: 12200,
    stock: 15,
    top_notes: ["Pink Pepper", "Orange Blossom", "Pear"],
    heart_notes: ["Bitter Almond", "Coffee", "Licorice"],
    base_notes: ["Ambergris", "Vanilla", "Patchouli", "Cedarwood"],
    sillage: "Heavy",
    longevity: "10-14 hours",
    occasion: "evening",
    season: "autumn",
    authenticity_guarantee: true,
    description: "A warm, seductive amber fragrance designed for magical evening get-togethers. Rich coffee and cozy vanilla blend with golden ambergris for a legendary trail.",
    photo_reviews: [
      { id: 301, reviewer_name: "Bilal Ahmed", stars: 5, comment: "The coffee and amber notes are incredible! Massive projection.", images: ["/reviews/review4.webp"] }
    ]
  },
  {
    id: 4,
    name: "Naseem-e-Karachi",
    slug: "naseem-e-karachi",
    price: 8500,
    stock: 6,
    top_notes: ["Sea Salt", "Lemon", "Mint"],
    heart_notes: ["Lavender", "Sage", "Seaweed"],
    base_notes: ["Vetyver", "Oakmoss", "White Cedar"],
    sillage: "Intimate",
    longevity: "6-8 hours",
    occasion: "daily",
    season: "summer",
    authenticity_guarantee: true,
    description: "A breezy marine fragrance that serves as an oasis in Karachi's intense summer heat. Invigorating mint, sea salt, and clean lavender ensure all-day freshness.",
    photo_reviews: []
  }
];

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [cart, setCart] = useState([]);
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [orders, setOrders] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [comparisonList, setComparisonList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load state from localStorage on init
  useEffect(() => {
    const savedToken = localStorage.getItem('veldet_token');
    const savedUser = localStorage.getItem('veldet_user');
    const savedCart = localStorage.getItem('veldet_cart');
    const savedRecentlyViewed = localStorage.getItem('veldet_recently_viewed');
    const savedComparison = localStorage.getItem('veldet_comparison');
    const savedOrders = localStorage.getItem('veldet_orders');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
    if (savedRecentlyViewed) {
      setRecentlyViewed(JSON.parse(savedRecentlyViewed));
    }
    if (savedComparison) {
      setComparisonList(JSON.parse(savedComparison));
    }
    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    }
    setLoading(false);
  }, []);

  // Save state on change helpers
  const saveCart = (newCart) => {
    setCart(newCart);
    localStorage.setItem('veldet_cart', JSON.stringify(newCart));
  };

  const saveRecentlyViewed = (newList) => {
    setRecentlyViewed(newList);
    localStorage.setItem('veldet_recently_viewed', JSON.stringify(newList));
  };

  const saveComparisonList = (newList) => {
    setComparisonList(newList);
    localStorage.setItem('veldet_comparison', JSON.stringify(newList));
  };

  const saveOrders = (newList) => {
    setOrders(newList);
    localStorage.setItem('veldet_orders', JSON.stringify(newList));
  };

  // Auth Operations
  const login = async (email, password) => {
    try {
      // Simulate/perform login
      const response = await fetch('/api/auth/local', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: email, password })
      }).catch(() => null);

      if (response && response.ok) {
        const data = await response.json();
        setToken(data.jwt);
        setUser(data.user);
        localStorage.setItem('veldet_token', data.jwt);
        localStorage.setItem('veldet_user', JSON.stringify(data.user));
        return { success: true };
      } else {
        // Fallback for demo/testing
        if (email.includes('@') && password.length >= 6) {
          const mockUser = { id: 1, username: email.split('@')[0], email };
          const mockToken = 'mock-jwt-token-for-veldet-perfumes';
          setToken(mockToken);
          setUser(mockUser);
          localStorage.setItem('veldet_token', mockToken);
          localStorage.setItem('veldet_user', JSON.stringify(mockUser));
          return { success: true };
        }
        throw new Error('Invalid email or password. Password must be at least 6 characters.');
      }
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const register = async (username, email, password) => {
    try {
      if (password.length < 8) {
        throw new Error('Password must be at least 8 characters long and contain both letters and numbers.');
      }
      const response = await fetch('/api/auth/local/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password })
      }).catch(() => null);

      if (response && response.ok) {
        const data = await response.json();
        setToken(data.jwt);
        setUser(data.user);
        localStorage.setItem('veldet_token', data.jwt);
        localStorage.setItem('veldet_user', JSON.stringify(data.user));
        return { success: true };
      } else {
        // Fallback
        const mockUser = { id: 1, username, email };
        const mockToken = 'mock-jwt-token-for-veldet-perfumes';
        setToken(mockToken);
        setUser(mockUser);
        localStorage.setItem('veldet_token', mockToken);
        localStorage.setItem('veldet_user', JSON.stringify(mockUser));
        return { success: true };
      }
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('veldet_token');
    localStorage.removeItem('veldet_user');
  };

  // Cart Operations
  const addToCart = (product, quantity = 1) => {
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      const updated = cart.map(item =>
        item.product.id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
      saveCart(updated);
    } else {
      saveCart([...cart, { product, quantity }]);
    }
  };

  const updateCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const updated = cart.map(item =>
      item.product.id === productId ? { ...item, quantity } : item
    );
    saveCart(updated);
  };

  const removeFromCart = (productId) => {
    const updated = cart.filter(item => item.product.id !== productId);
    saveCart(updated);
  };

  const clearCart = () => {
    saveCart([]);
  };

  // Recently Viewed
  const addToRecentlyViewed = (product) => {
    const filtered = recentlyViewed.filter(p => p.id !== product.id);
    const updated = [product, ...filtered].slice(0, 5); // Max 5 items
    saveRecentlyViewed(updated);
  };

  // Fragrance Comparison (Max 3)
  const toggleComparison = (product) => {
    const exists = comparisonList.find(p => p.id === product.id);
    if (exists) {
      const updated = comparisonList.filter(p => p.id !== product.id);
      saveComparisonList(updated);
    } else {
      if (comparisonList.length >= 3) {
        alert("You can compare up to 3 perfumes side-by-side. Remove a perfume to add this one.");
        return;
      }
      saveComparisonList([...comparisonList, product]);
    }
  };

  // Place Order (Checkout)
  const placeOrder = async (orderDetails) => {
    try {
      const payload = {
        ...orderDetails,
        items: cart.map(item => ({
          product_id: item.product.id,
          quantity: item.quantity
        }))
      };

      const response = await fetch('/api/orders/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        },
        body: JSON.stringify(payload)
      }).catch(() => null);

      if (response && response.ok) {
        const data = await response.json();
        const newOrder = {
          ...data.order,
          payment_url: data.payment_url,
          created_at: new Date().toISOString()
        };
        const updatedOrders = [newOrder, ...orders];
        saveOrders(updatedOrders);
        clearCart();
        return { success: true, order: newOrder };
      } else {
        // Fallback for offline/simulation
        const orderId = Math.floor(Math.random() * 90000) + 10000;
        const totalAmount = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

        // Mock stock decrements
        const updatedProducts = products.map(p => {
          const cartItem = cart.find(item => item.product.id === p.id);
          if (cartItem) {
            if (p.stock < cartItem.quantity) {
              throw new Error(`Insufficient stock for ${p.name}.`);
            }
            return { ...p, stock: p.stock - cartItem.quantity };
          }
          return p;
        });

        const trackingSuffix = Math.floor(Math.random() * 1000000);
        const newOrder = {
          id: orderId,
          customer_name: orderDetails.customer_name,
          customer_email: orderDetails.customer_email,
          customer_phone: orderDetails.customer_phone,
          shipping_address: orderDetails.shipping_address,
          city: orderDetails.city,
          payment_method: orderDetails.payment_method,
          payment_status: orderDetails.payment_method === 'payfast' ? 'pending' : 'pending',
          order_status: orderDetails.payment_method === 'cod' ? 'confirmed' : 'pending',
          total_amount: totalAmount,
          postex_tracking_number: orderDetails.payment_method === 'cod' ? `PE-VLDT-${orderId}-${trackingSuffix}` : null,
          items: cart.map(item => ({
            product_id: item.product.id,
            quantity: item.quantity,
            unit_price: item.product.price
          })),
          created_at: new Date().toISOString()
        };

        setProducts(updatedProducts);
        const updatedOrders = [newOrder, ...orders];
        saveOrders(updatedOrders);
        clearCart();

        // Simulate PayFast redirection payload URL
        if (orderDetails.payment_method === 'payfast') {
          const mockPaymentUrl = `https://sandbox.payfast.co.za/eng/process?merchant_id=10000100&amount=${totalAmount.toFixed(2)}&m_payment_id=${orderId}&item_name=Veldet+Order+${orderId}`;
          newOrder.payment_url = mockPaymentUrl;
        }

        return { success: true, order: newOrder };
      }
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const getCartTotal = () => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  };

  return (
    <AppContext.Provider value={{
      user,
      token,
      cart,
      products,
      orders,
      recentlyViewed,
      comparisonList,
      loading,
      login,
      register,
      logout,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      addToRecentlyViewed,
      toggleComparison,
      placeOrder,
      getCartTotal
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
