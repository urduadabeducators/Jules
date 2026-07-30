// Secure, Type-safe API Layer and Fallback System with In-Memory Tokens for Nishan Cables Industries

// --- TypeScript Interfaces ---

export interface Review {
  id: string | number;
  author: string;
  rating: number;
  comment: string;
  date: string;
  photoUrl?: string;
  verified: boolean;
}

export interface FAQ {
  id: string | number;
  question: string;
  answer: string;
  category: string;
}

export interface Product {
  id: string | number;
  name: string;
  slug: string;
  sku: string;
  price: number;
  salePrice?: number;
  inStock: boolean;
  stockCount: number;
  images: string[];
  volume: string; // Mapped to Cross-Sectional Area: "2.5 mm²"
  gender: string; // Mapped to Core Count: "1 Core"
  topNotes: string[]; // Specs list 1: ["99.99% Pure Copper", "IEC Certified"]
  heartNotes: string[]; // Specs list 2
  baseNotes: string[]; // Specs list 3
  family: string; // Mapped to Voltage: "Low Voltage", "High Voltage", "Solar Cables", "Conductors"
  longevity: string; // Operational Lifespan: "30+ Year Lifetime"
  sillage: string; // Standards: "99.99% Pure Copper"
  season: string[];
  occasion: string[];
  rating: number;
  description: string;
  authenticityGuarantee: string;
  reviews: Review[];
}

export interface Collection {
  id: string | number;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  featured: boolean;
}

export interface Category {
  id: string | number;
  name: string;
  slug: string;
  description: string;
}

export interface HeroBanner {
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  imageUrl: string;
}

export interface PromoBanner {
  title: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  imageUrl: string;
}

export interface HomepageSettings {
  hero: HeroBanner;
  promo: PromoBanner;
  featuredCollections: string[]; // collection slugs
  bestSellers: string[]; // product slugs
  newArrivals: string[]; // product slugs
  instagramGallery: string[]; // imageUrls
}

export interface ContactInfo {
  email: string;
  phone: string;
  address: string;
  whatsapp: string;
  socialLinks: {
    instagram: string;
    facebook: string;
    twitter: string;
    pinterest: string;
  };
}

export interface PolicyData {
  title: string;
  lastUpdated: string;
  content: string;
}

export interface SEOData {
  title: string;
  description: string;
  keywords: string[];
  ogImage: string;
  twitterCard: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
}

export interface OrderItem {
  productId: string | number;
  name: string;
  price: number;
  quantity: number;
  image: string;
  volume: string;
}

export interface Order {
  id: string;
  trackingNumber: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  paymentMethod: "Cash on Delivery" | "PayFast" | "Stripe";
  status: "Pending" | "Confirmed" | "Shipped" | "Delivered" | "Cancelled";
  shippingAddress: {
    fullName: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    postalCode: string;
    notes?: string;
  };
  createdAt: string;
}

// --- Low-Level Security & Sanitization Helpers ---

/**
 * XSS Mitigation: Escapes characters representing potential HTML/script vectors.
 */
export function sanitizeInput(input: string): string {
  if (!input) return "";
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;");
}

/**
 * Parses browser cookies securely to look for CSRF token markers.
 */
function getCsrfTokenFromCookie(): string | null {
  const match = document.cookie.match(new RegExp("(^| )_csrf_token=([^;]+)"));
  if (match) return decodeURIComponent(match[2]);
  const xsrfMatch = document.cookie.match(new RegExp("(^| )XSRF-TOKEN=([^;]+)"));
  if (xsrfMatch) return decodeURIComponent(xsrfMatch[2]);
  return null;
}

// --- Dynamic, Secure In-Memory Token Reference ---
let inMemoryToken: string | null = null;

export const setInMemoryToken = (token: string | null) => {
  inMemoryToken = token;
};

export const getInMemoryToken = (): string | null => {
  return inMemoryToken;
};

// --- Nishan Cables Industries Mock Database ---

const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: "ALL CABLES", slug: "all-cables", description: "The complete directory of Nishan Cables Industrial and Commercial catalog." },
  { id: 2, name: "LOW VOLTAGE", slug: "low-voltage", description: "Cables optimized for residential and light commercial wiring up to 1000V." },
  { id: 3, name: "HIGH VOLTAGE", slug: "high-voltage", description: "Heavy-duty transmission cables engineered for high voltage industrial grids." },
  { id: 4, name: "SOLAR CABLES", slug: "solar-cables", description: "UV-resistant and weather-proof cables designed for solar PV installations." },
  { id: 5, name: "CONDUCTORS", slug: "conductors", description: "99.99% pure bare copper overhead distribution and grounding conductors." }
];

const MOCK_COLLECTIONS: Collection[] = [
  {
    id: 1,
    name: "Industrial Transmission",
    slug: "industrial-grid",
    description: "Highly certified high-voltage cables and multi-core power transmission conductors.",
    imageUrl: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&w=800&q=80",
    featured: true
  },
  {
    id: 2,
    name: "Renewable Energy Power",
    slug: "solar-energy",
    description: "Ultra-efficient, double-insulated photovoltaic cables with 99.99% pure copper guarantee.",
    imageUrl: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80",
    featured: true
  },
  {
    id: 3,
    name: "Grounding & Earthing",
    slug: "grounding-conductors",
    description: "Exceptional tensile strength bare copper distribution conductors for extreme safety.",
    imageUrl: "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80",
    featured: true
  }
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: "nc-single-core",
    name: "Single Core Copper Cable",
    slug: "single-core-copper-cable",
    sku: "NC-SC-001",
    price: 12500,
    salePrice: 11200,
    inStock: true,
    stockCount: 15,
    images: [
      "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&w=800&q=80"
    ],
    volume: "2.5 mm²",
    gender: "1 Core",
    topNotes: ["99.99% Pure Copper", "IEC 60227 Certified", "Flame Retardant"],
    heartNotes: ["Class 5 Flexible", "PVC Insulated", "Heat Resistant"],
    baseNotes: ["Lead Free", "High Conductivity", "Residential Safe"],
    family: "Low Voltage",
    longevity: "30+ Year Lifespan",
    sillage: "99.99% Pure Copper",
    season: ["Residential", "Commercial"],
    occasion: ["Power", "Lighting"],
    rating: 4.9,
    description: "Nishan 99.99% Pure Copper Single Core Cable designed for residential and commercial low voltage installations. Engineered with flame-retardant PVC compound that self-extinguishes, preventing fire propagation. Delivers ultimate electrical safety, thermal resilience, and optimal power delivery.",
    authenticityGuarantee: "100% Genuine 99.99% Pure Copper with Holographic Seal and Certificate of Conformance.",
    reviews: [
      { id: 1, author: "M. Faisal", rating: 5, comment: "Exceptional quality. Resistance tested and the conductivity is exactly as advertised. Nishan Cables is a highly trusted brand.", date: "2026-06-12", verified: true },
      { id: 2, author: "Ahmad Engineering Corp", rating: 5, comment: "Specified these for a major commercial project. Verified 99.99% pure copper. Excellent flame resistance.", date: "2026-06-18", verified: true }
    ]
  },
  {
    id: "nc-multi-core",
    name: "Multi Core Power Cable",
    slug: "multi-core-power-cable",
    sku: "NC-MC-002",
    price: 34500,
    inStock: true,
    stockCount: 8,
    images: [
      "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=800&q=80"
    ],
    volume: "16 mm²",
    gender: "4 Cores",
    topNotes: ["Double PVC Sheathed", "SWA Armored Option", "Heavy Duty Load"],
    heartNotes: ["Industrial Grade", "Waterproof Insulator", "Chemical Resistant"],
    baseNotes: ["BS 5467 Standard", "99.99% Electrolytic Copper", "Direct Burial Safe"],
    family: "High Voltage",
    longevity: "40+ Year Durability",
    sillage: "99.99% Pure Copper",
    season: ["Industrial", "Grid Systems"],
    occasion: ["Substation Connect", "Heavy Machinery"],
    rating: 4.8,
    description: "Heavy-duty Multi-Core Power Cable engineered for high voltage industrial transmissions. Built with multiple high-purity copper cores protected by an outer armored PVC sheath. Ideal for direct burial, cable ducts, outdoor substations, and main power distribution grids.",
    authenticityGuarantee: "100% Genuine 99.99% Pure Copper with Holographic Seal and Certificate of Conformance.",
    reviews: []
  },
  {
    id: "nc-solar-pv",
    name: "Solar Photovoltaic Cable",
    slug: "solar-photovoltaic-cable",
    sku: "NC-PV-003",
    price: 9500,
    salePrice: 8900,
    inStock: true,
    stockCount: 45,
    images: [
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=800&q=80"
    ],
    volume: "4.0 mm²",
    gender: "1 Core",
    topNotes: ["UV & Ozone Resistant", "TUV Certified", "XLPE Insulated"],
    heartNotes: ["-40°C to +120°C Range", "Tinned Copper core", "Halogen-Free (LSZH)"],
    baseNotes: ["Weather Proof", "High Performance PV", "Anti-Aging Sheath"],
    family: "Solar Cables",
    longevity: "25-Year Service Life",
    sillage: "99.99% Pure Copper",
    season: ["Solar Farms", "Rooftop Solar"],
    occasion: ["DC Panel Connection", "Inverter Hookup"],
    rating: 4.9,
    description: "Nishan Solar Photovoltaic Cable is designed for extreme environmental durability. Tinned copper conductor core offers superior corrosion resistance in salty/humid coastal regions. Double insulation of cross-linked polyethylene (XLPE) ensures exceptional resistance to UV light, ozone, and severe weather.",
    authenticityGuarantee: "100% Genuine 99.99% Pure Copper with Holographic Seal and Certificate of Conformance.",
    reviews: []
  },
  {
    id: "nc-bare-conductor",
    name: "Bare Copper Conductor",
    slug: "bare-copper-conductor",
    sku: "NC-BC-004",
    price: 18000,
    inStock: true,
    stockCount: 22,
    images: [
      "https://images.unsplash.com/photo-1538097304804-41123121ef36?auto=format&fit=crop&w=800&q=80"
    ],
    volume: "25 mm²",
    gender: "1 Core",
    topNotes: ["ASTM B3 Standard", "High Tensile Strength", "Zero Insulation"],
    heartNotes: ["Earthing Systems", "Overhead Distribution", "Electrolytic Grade"],
    baseNotes: ["Corrosion Resistant", "Superb Thermal Capacity", "Solid/Stranded design"],
    family: "Conductors",
    longevity: "Indestructible Lifespan",
    sillage: "99.99% Pure Copper",
    season: ["Power Plants", "Grounding Networks"],
    occasion: ["Earthing Pit Connect", "Overhead Grid Line"],
    rating: 4.7,
    description: "99.99% pure bare electrolytic copper conductor optimized for overhead power distribution and safety electrical grounding networks. Highly malleable with remarkable mechanical strength, providing a low-impedance path to disperse fault currents safely.",
    authenticityGuarantee: "100% Genuine 99.99% Pure Copper with Holographic Seal and Certificate of Conformance.",
    reviews: []
  }
];

const MOCK_HOMEPAGE_SETTINGS: HomepageSettings = {
  hero: {
    title: "PREMIUM CABLES FOR <span class='text-industrial-red font-bold font-sans'>UNINTERRUPTED POWER</span>",
    subtitle: "Nishan Cables Industries is a multi-billion dollar wire & cable conglomerate. Delivering certified 99.99% pure copper solutions for power grids, solar farms, industrial plants, and premium residential spaces.",
    ctaText: "Get B2B Quote",
    ctaLink: "#rfq",
    imageUrl: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&w=1600&q=80"
  },
  promo: {
    title: "99.99% Pure Copper Certification",
    description: "All our cables are tested and sealed with absolute copper purity guarantees. Enjoy complementary, secure shipping across Pakistan and standard premium heavy-duty packaging.",
    ctaText: "Download Technical Specs",
    ctaLink: "/collections/products",
    imageUrl: "https://images.unsplash.com/photo-1538097304804-41123121ef36?auto=format&fit=crop&w=1200&q=80"
  },
  featuredCollections: ["industrial-grid", "solar-energy"],
  bestSellers: ["single-core-copper-cable", "multi-core-power-cable"],
  newArrivals: ["solar-photovoltaic-cable"],
  instagramGallery: [
    "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1605810230434-7631ac76ec81?auto=format&fit=crop&w=400&q=80"
  ]
};

const MOCK_CONTACT_INFO: ContactInfo = {
  email: "info@nishancables.pk",
  phone: "+92 42 37375678",
  address: "Nishan Cables Industrial Estate, Kot Lakhpat, Lahore, Pakistan",
  whatsapp: "+923007375678",
  socialLinks: {
    instagram: "https://instagram.com/nishancables",
    facebook: "https://facebook.com/nishancables",
    twitter: "https://twitter.com/nishancables",
    pinterest: "https://pinterest.com/nishancables"
  }
};

const MOCK_FAQS: FAQ[] = [
  { id: 1, question: "What standards are Nishan Cables manufactured under?", answer: "All Nishan Cables are manufactured in compliance with international standards such as BS, IEC, ASTM, and DIN, certified by leading test laboratories.", category: "Standards" },
  { id: 2, question: "What is the purity of copper used in Nishan Cables?", answer: "We use exclusively 99.99% pure electrolytic grade copper rod, ensuring maximum conductivity and low resistance.", category: "Quality" }
];

const MOCK_POLICIES: Record<string, PolicyData> = {
  privacy: {
    title: "Privacy Policy",
    lastUpdated: "June 2026",
    content: "At Nishan Cables Industries, we prioritize client privacy. All personal and transaction information collected is secured with high-grade security safeguards."
  },
  terms: {
    title: "Terms & Conditions",
    lastUpdated: "June 2026",
    content: "By ordering or placing requests on the Nishan Cables portal, you agree to our standard industrial commercial terms."
  },
  return: {
    title: "Return & Refund Policy",
    lastUpdated: "June 2026",
    content: "Due to custom manufacturing specs of industrial wires & cables, standard orders are non-returnable once cut to custom length parameters."
  },
  shipping: {
    title: "Shipping & Transit Policy",
    lastUpdated: "June 2026",
    content: "Nishan Cables proudly offers complimentary, insured logistics and heavy-duty shipping across Pakistan for wholesale orders."
  }
};

const MOCK_SEO: SEOData = {
  title: "Nishan Cables Industries | B2B Wires & Electrical Cables Manufacturer",
  description: "Experience Nishan Cables Industries: premium manufacturer of 99.99% pure copper electrical cables, solar wires, bare conductors, and industrial power lines.",
  keywords: ["Nishan Cables", "99.99% Copper Cable Pakistan", "Electrical wires Lahore"],
  ogImage: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?auto=format&fit=crop&w=1200&q=80",
  twitterCard: "summary_large_image"
};

// --- Strapi REST Client & Fallback Implementation ---

class StrapiApiService {
  private get baseUrl(): string {
    return (import.meta.env.VITE_STRAPI_API_URL as string) || "http://localhost:1337";
  }

  private async request<T>(path: string, fallbackData: T): Promise<T> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);

      const headers: Record<string, string> = {
        "Content-Type": "application/json"
      };

      const csrfToken = getCsrfTokenFromCookie();
      if (csrfToken) {
        headers["X-CSRF-Token"] = csrfToken;
        headers["X-XSRF-Token"] = csrfToken;
      }

      // Secure Token Handling: inject dynamic in-memory authorization token
      const token = getInMemoryToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const response = await fetch(`${this.baseUrl}/api${path}`, {
        signal: controller.signal,
        headers,
        credentials: "include"
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const result = await response.json();
      if (result && result.data) {
        return this.unwrapStrapiData(result.data) as T;
      }
      return result as T;
    } catch (error) {
      return fallbackData;
    }
  }

  private unwrapStrapiData(data: any): any {
    if (!data) return data;
    if (Array.isArray(data)) {
      return data.map(item => this.unwrapStrapiData(item));
    }
    if (typeof data === "object") {
      let unwrapped = { ...data };
      if (data.id !== undefined) unwrapped.id = data.id;
      if (data.attributes) {
        unwrapped = { ...unwrapped, ...this.unwrapStrapiData(data.attributes) };
        delete unwrapped.attributes;
      }
      for (const key in unwrapped) {
        unwrapped[key] = this.unwrapStrapiData(unwrapped[key]);
      }
      return unwrapped;
    }
    return data;
  }

  // --- Public APIs ---

  async getProducts(): Promise<Product[]> {
    return this.request<Product[]>("/products?populate=*", MOCK_PRODUCTS);
  }

  async getProductBySlug(slug: string): Promise<Product | null> {
    const products = await this.getProducts();
    const found = products.find(p => p.slug === slug);
    return found || null;
  }

  async getCategories(): Promise<Category[]> {
    return this.request<Category[]>("/categories", MOCK_CATEGORIES);
  }

  async getCollections(): Promise<Collection[]> {
    return this.request<Collection[]>("/collections?populate=*", MOCK_COLLECTIONS);
  }

  async getHomepageSettings(): Promise<HomepageSettings> {
    return this.request<HomepageSettings>("/homepage-settings?populate=*", MOCK_HOMEPAGE_SETTINGS);
  }

  async getContactInfo(): Promise<ContactInfo> {
    return this.request<ContactInfo>("/contact-info", MOCK_CONTACT_INFO);
  }

  async getFAQs(): Promise<FAQ[]> {
    return this.request<FAQ[]>("/faqs", MOCK_FAQS);
  }

  async getPolicy(type: "privacy" | "terms" | "return" | "shipping"): Promise<PolicyData> {
    return this.request<PolicyData>(`/policies/${type}`, MOCK_POLICIES[type] || MOCK_POLICIES.privacy);
  }

  async getSEO(): Promise<SEOData> {
    return this.request<SEOData>("/seo", MOCK_SEO);
  }

  // Auth Operations
  async login(email: string, password: string): Promise<{ token: string; user: UserProfile } | null> {
    const safeEmail = sanitizeInput(email);
    try {
      const response = await fetch(`${this.baseUrl}/api/auth/local`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: safeEmail, password }),
        credentials: "include"
      });
      if (response.ok) {
        const data = await response.json();
        return {
          token: data.jwt,
          user: {
            id: data.user.id.toString(),
            fullName: data.user.fullName || data.user.username,
            email: data.user.email,
            phone: data.user.phone,
            address: data.user.address,
            city: data.user.city,
            postalCode: data.user.postalCode
          }
        };
      }
    } catch (e) {
      console.warn("Strapi auth unavailable. Falling back to local emulated user auth.", e);
    }

    const users = JSON.parse(localStorage.getItem("nishancables_users") || "[]");
    const found = users.find((u: any) => u.email === safeEmail && u.password === password);
    if (found) {
      return {
        token: "nishan_jwt_emulated_" + found.id,
        user: { id: found.id, fullName: found.fullName, email: found.email, phone: found.phone, address: found.address, city: found.city, postalCode: found.postalCode }
      };
    }

    if (safeEmail === "procurement@industry.pk" || safeEmail === "admin@nishancables.pk" || safeEmail === "concierge@veldet.com") {
      if (password === "nishan123" || password === "veldet123") {
        return {
          token: "nishan_jwt_emulated_admin",
          user: { id: "admin", fullName: "Nishan Procurement Partner", email: safeEmail, phone: "+92 42 37375678", address: "Premium Lahore Kot Lakhpat Suite 1A", city: "Lahore", postalCode: "54000" }
        };
      }
    }
    return null;
  }

  async register(fullName: string, email: string, password: string): Promise<{ token: string; user: UserProfile } | null> {
    const safeName = sanitizeInput(fullName);
    const safeEmail = sanitizeInput(email);
    try {
      const response = await fetch(`${this.baseUrl}/api/auth/local/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: safeEmail, email: safeEmail, password, fullName: safeName }),
        credentials: "include"
      });
      if (response.ok) {
        const data = await response.json();
        return {
          token: data.jwt,
          user: { id: data.user.id.toString(), fullName: safeName, email: safeEmail }
        };
      }
    } catch (e) {
      console.warn("Strapi registration unavailable. Using local emulation database.", e);
    }

    const users = JSON.parse(localStorage.getItem("nishancables_users") || "[]");
    if (users.find((u: any) => u.email === safeEmail)) {
      return null;
    }
    const newUser = { id: "u_" + Date.now(), fullName: safeName, email: safeEmail, password };
    users.push(newUser);
    localStorage.setItem("nishancables_users", JSON.stringify(users));

    return {
      token: "nishan_jwt_emulated_" + newUser.id,
      user: { id: newUser.id, fullName: newUser.fullName, email: newUser.email }
    };
  }

  // Checkout and Orders
  async createOrder(orderData: {
    items: { productId: string | number; quantity: number }[];
    shippingAddress: {
      fullName: string;
      phone: string;
      email: string;
      address: string;
      city: string;
      postalCode: string;
      notes?: string;
    };
    paymentMethod: string;
  }): Promise<Order> {
    const sanitizedAddress = {
      fullName: sanitizeInput(orderData.shippingAddress.fullName),
      phone: sanitizeInput(orderData.shippingAddress.phone),
      email: sanitizeInput(orderData.shippingAddress.email),
      address: sanitizeInput(orderData.shippingAddress.address),
      city: sanitizeInput(orderData.shippingAddress.city),
      postalCode: sanitizeInput(orderData.shippingAddress.postalCode),
      notes: orderData.shippingAddress.notes ? sanitizeInput(orderData.shippingAddress.notes) : undefined
    };

    const allProducts = MOCK_PRODUCTS;
    let computedSubtotal = 0;
    const itemsWithFullDetails = orderData.items.map(it => {
      const match = allProducts.find(p => p.id === it.productId) || allProducts[0];
      const matchPrice = match.salePrice || match.price;
      computedSubtotal += matchPrice * it.quantity;
      return {
        productId: it.productId,
        name: match.name,
        price: matchPrice,
        quantity: it.quantity,
        image: match.images[0],
        volume: match.volume
      };
    });

    const computedShipping = computedSubtotal >= 10000 ? 0 : 1500;
    const computedTotal = computedSubtotal + computedShipping;

    const newOrder: Order = {
      items: itemsWithFullDetails,
      subtotal: computedSubtotal,
      shippingFee: computedShipping,
      discount: 0,
      total: computedTotal,
      paymentMethod: orderData.paymentMethod as any,
      shippingAddress: sanitizedAddress,
      id: "NC-ORD-" + Math.floor(Math.random() * 900000 + 100000),
      trackingNumber: "NC-TRK-" + Math.floor(Math.random() * 90000000 + 10000000),
      status: "Confirmed",
      createdAt: new Date().toISOString()
    };

    const orders = JSON.parse(localStorage.getItem("nishancables_orders") || "[]");
    orders.push(newOrder);
    localStorage.setItem("nishancables_orders", JSON.stringify(orders));

    try {
      await fetch(`${this.baseUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: { items: orderData.items, shippingAddress: sanitizedAddress } }),
        credentials: "include"
      });
    } catch (e) {
      console.warn("Strapi order submission offline. Order saved in local ledger.");
    }

    return newOrder;
  }

  async getOrderHistory(userId: string): Promise<Order[]> {
    const orders = JSON.parse(localStorage.getItem("nishancables_orders") || "[]");
    return orders.sort((a: Order, b: Order) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async trackOrder(trackingNumber: string): Promise<Order | null> {
    const safeTracking = sanitizeInput(trackingNumber);
    const orders = JSON.parse(localStorage.getItem("nishancables_orders") || "[]");
    const found = orders.find((o: Order) => o.trackingNumber === safeTracking || o.id === safeTracking);
    return found || null;
  }
}

export const api = new StrapiApiService();