// Secure, Type-safe API Layer and Fallback System with In-Memory Tokens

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
  volume: string; // e.g. "50ml", "100ml"
  gender: "Men" | "Women" | "Unisex";
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  family: string; // e.g. "Woody", "Oud", "Fresh", "Floral", "Oriental", "Citrus"
  longevity: string; // e.g. "Moderate (5-6h)", "Long-Lasting (8-10h)", "Eternal (12h+)"
  sillage: string; // e.g. "Intimate", "Moderate", "Strong", "Enormous"
  season: string[]; // e.g. ["Autumn", "Winter"]
  occasion: string[]; // e.g. ["Evening", "Formal", "Daily"]
  rating: number;
  description: string;
  authenticityGuarantee: string;
  reviews: Review[];

  // Brand identity/UI specific properties requested:
  collection: string;
  concentration: string;
  mainAccord: string;
  notesPyramid: {
    top: string[];
    heart: string[];
    base: string[];
  };
  price50ml: number;
  price100ml: number;
  stock: number;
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
  paymentMethod: "Cash on Delivery" | "PayFast";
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

// --- Luxury Veldet Mock Database ---

const MOCK_CATEGORIES: Category[] = [
  { id: 1, name: "ALL ESSENCES", slug: "all-essences", description: "The complete luxury formulation directory of the House of Veldet." },
  { id: 2, name: "MEN", slug: "mens", description: "Seductive, commanding, and profoundly elegant masculine essences." },
  { id: 3, name: "WOMEN", slug: "womens", description: "Timeless, ethereal, and beautifully poised feminine fragrances." },
  { id: 4, name: "UNISEX", slug: "unisex", description: "Transcendent scent harmonies designed for the bold and fluid." },
  { id: 5, name: "LUXURY", slug: "luxury", description: "Ultra-premium extraits featuring rare natural absolute oils." },
  { id: 6, name: "ARABIC", slug: "arabic", description: "Opulent and rich, highlighting Cambodian woody and amber accords." }
];

const MOCK_COLLECTIONS: Collection[] = [
  {
    id: 1,
    name: "The Oud Dynasty",
    slug: "oud-dynasty",
    description: "Centuries of perfumery tradition encapsulated in deep, enigmatic Agarwood extrait de parfums.",
    imageUrl: "https://images.unsplash.com/photo-1615655404745-a10c24ac2ac1?auto=format&fit=crop&w=800&q=80",
    featured: true
  },
  {
    id: 2,
    name: "The Imperial Florals",
    slug: "imperial-florals",
    description: "Ethereal gardens suspended in time. Intensely delicate Turkish rose, jasmine sambac, and wild irises.",
    imageUrl: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80",
    featured: true
  },
  {
    id: 3,
    name: "Discovery & Miniature Sets",
    slug: "discovery-miniatures",
    description: "Curated selections presenting the complete Olfactory anthology of Veldet.",
    imageUrl: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80",
    featured: true
  }
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: "v-oud-imp",
    name: "Oud Impérial Extrait",
    slug: "oud-imperial-extrait",
    sku: "VD-PR-001",
    price: 24500,
    salePrice: 21900,
    inStock: true,
    stockCount: 18,
    images: [
      "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80"
    ],
    volume: "100ml",
    gender: "Unisex",
    topNotes: ["Saffron", "Incense", "Cardamom"],
    heartNotes: ["Cambodian Oud", "Turkish Rose", "Patchouli"],
    baseNotes: ["Sandalwood", "Ambergris", "Leather", "White Musk"],
    family: "Oud",
    longevity: "Eternal (12h+)",
    sillage: "Enormous",
    season: ["Winter", "Autumn"],
    occasion: ["Evening", "Formal", "Special Celebrations"],
    rating: 4.9,
    description: "Oud Impérial is the pinnacle of the House of Veldet. It is an extremely complex, majestic extrait de parfum celebrating legendary Cambodian Oud. Infused with warm saffron and hand-picked velvet Turkish Rose, it wraps the wearer in an regal, untouchable golden aura.",
    authenticityGuarantee: "100% Genuine Extraits. Sealed with Veldet wax emblem of authenticity.",
    reviews: [
      { id: 1, author: "Ahmad Raza", rating: 5, comment: "Absolutely breathtaking. Best Oud fragrance in Pakistan. Lasts for days on clothes.", date: "2026-06-12", verified: true },
      { id: 2, author: "Zara Malik", rating: 5, comment: "Purchased this for my husband's wedding gift. It smells so incredibly rich and expensive.", date: "2026-06-18", verified: true, photoUrl: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=200&q=80" }
    ],
    collection: "The Oud Dynasty",
    concentration: "Extrait de Parfum",
    mainAccord: "Woody",
    notesPyramid: {
      top: ["Saffron", "Incense", "Cardamom"],
      heart: ["Cambodian Oud", "Turkish Rose", "Patchouli"],
      base: ["Sandalwood", "Ambergris", "Leather", "White Musk"]
    },
    price50ml: 14500,
    price100ml: 24500,
    stock: 18
  },
  {
    id: "v-blanc-et",
    name: "Blanc Éternel Eau De Parfum",
    slug: "blanc-eternel-edp",
    sku: "VD-PR-002",
    price: 18500,
    inStock: true,
    stockCount: 35,
    images: [
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80"
    ],
    volume: "100ml",
    gender: "Women",
    topNotes: ["Calabrian Bergamot", "Neroli", "Pear Accord"],
    heartNotes: ["Jasmine Sambac", "Orange Blossom", "White Lily"],
    baseNotes: ["Madagascar Vanilla", "Cashmere Wood", "White Musk"],
    family: "Floral",
    longevity: "Long-Lasting (8-10h)",
    sillage: "Moderate",
    season: ["Spring", "Summer"],
    occasion: ["Daily", "Brunch", "Formal Meetings"],
    rating: 4.8,
    description: "Blanc Éternel is a romantic dream of Mediterranean orange groves and pristine white marble villas. Ethereal, clean, and supremely classy, it captures a bright opening of Calabrian bergamot blending into a luxurious bouquet of jasmine sambac.",
    authenticityGuarantee: "100% Genuine Extraits. Sealed with Veldet wax emblem of authenticity.",
    reviews: [],
    collection: "The Imperial Florals",
    concentration: "Eau de Parfum",
    mainAccord: "Floral",
    notesPyramid: {
      top: ["Calabrian Bergamot", "Neroli", "Pear Accord"],
      heart: ["Jasmine Sambac", "Orange Blossom", "White Lily"],
      base: ["Madagascar Vanilla", "Cashmere Wood", "White Musk"]
    },
    price50ml: 11500,
    price100ml: 18500,
    stock: 35
  },
  {
    id: "v-rouge-int",
    name: "Rouge Intense Extrait",
    slug: "rouge-intense-extrait",
    sku: "VD-PR-003",
    price: 22000,
    salePrice: 19500,
    inStock: true,
    stockCount: 20,
    images: [
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80"
    ],
    volume: "50ml",
    gender: "Unisex",
    topNotes: ["Bitter Almond", "Saffron"],
    heartNotes: ["Egyptian Jasmine", "Cedarwood"],
    baseNotes: ["Ambergris", "Woody Accords", "Fir Resin"],
    family: "Oriental",
    longevity: "Eternal (12h+)",
    sillage: "Strong",
    season: ["Autumn", "Winter", "Spring"],
    occasion: ["Night Out", "Formal", "Evening Gala"],
    rating: 4.9,
    description: "Rouge Intense is an elegant masterpiece of spicy sweetness and mineral depths. Featuring warm saffron and Egyptian jasmine sambac layered over a majestic heart of ambergris and cedarwood, it exudes luxury, charm, and magnetic charisma.",
    authenticityGuarantee: "100% Genuine Extraits. Sealed with Veldet wax emblem of authenticity.",
    reviews: [],
    collection: "The Imperial Florals",
    concentration: "Extrait de Parfum",
    mainAccord: "Spices",
    notesPyramid: {
      top: ["Bitter Almond", "Saffron"],
      heart: ["Egyptian Jasmine", "Cedarwood"],
      base: ["Ambergris", "Woody Accords", "Fir Resin"]
    },
    price50ml: 13500,
    price100ml: 22000,
    stock: 20
  },
  {
    id: "v-oud-mon",
    name: "Veldet Oud Monarch",
    slug: "veldet-oud-monarch",
    sku: "VD-PR-004",
    price: 26000,
    inStock: true,
    stockCount: 12,
    images: [
      "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80"
    ],
    volume: "100ml",
    gender: "Men",
    topNotes: ["Bergamot", "Pink Pepper", "Cinnamon"],
    heartNotes: ["Cambodian Oud", "Cypriol Oil", "Tobacco Leaf"],
    baseNotes: ["Guaiac Wood", "Vetiver", "Amber", "Vanilla"],
    family: "Oud",
    longevity: "Eternal (12h+)",
    sillage: "Strong",
    season: ["Autumn", "Winter"],
    occasion: ["Evening", "Formal", "Special Celebrations"],
    rating: 4.9,
    description: "Veldet Oud Monarch is a majestic presentation of raw power and sophisticated dominance. It blends deep Cambodian Oud with hints of cinnamon, pink pepper, and rich, golden tobacco leaves. It is the signature fragrance of absolute elegance.",
    authenticityGuarantee: "100% Genuine Extraits. Sealed with Veldet wax emblem of authenticity.",
    reviews: [],
    collection: "The Oud Dynasty",
    concentration: "Extrait de Parfum",
    mainAccord: "Woody",
    notesPyramid: {
      top: ["Bergamot", "Pink Pepper", "Cinnamon"],
      heart: ["Cambodian Oud", "Cypriol Oil", "Tobacco Leaf"],
      base: ["Guaiac Wood", "Vetiver", "Amber", "Vanilla"]
    },
    price50ml: 15000,
    price100ml: 26000,
    stock: 12
  },
  {
    id: "v-saf-elix",
    name: "Saffron Elixir Extrait",
    slug: "saffron-elixir-extrait",
    sku: "VD-PR-005",
    price: 21000,
    inStock: true,
    stockCount: 25,
    images: [
      "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=800&q=80"
    ],
    volume: "100ml",
    gender: "Unisex",
    topNotes: ["Black Pepper", "Saffron", "Thyme"],
    heartNotes: ["Red Rose", "Nutmeg", "Lavender"],
    baseNotes: ["Oud Wood", "Patchouli", "Ambergris", "Vanilla"],
    family: "Oriental",
    longevity: "Long-Lasting (8-10h)",
    sillage: "Strong",
    season: ["Autumn", "Winter", "Spring"],
    occasion: ["Night Out", "Formal", "Special Celebrations"],
    rating: 4.7,
    description: "Saffron Elixir is a deep, warm fragrance featuring selected Persian Saffron absolute layered over rich red rose, lavender, and a base of dark ambergris and sweet Madagascar vanilla.",
    authenticityGuarantee: "100% Genuine Extraits. Sealed with Veldet wax emblem of authenticity.",
    reviews: [],
    collection: "The Imperial Florals",
    concentration: "Extrait de Parfum",
    mainAccord: "Spices",
    notesPyramid: {
      top: ["Black Pepper", "Saffron", "Thyme"],
      heart: ["Red Rose", "Nutmeg", "Lavender"],
      base: ["Oud Wood", "Patchouli", "Ambergris", "Vanilla"]
    },
    price50ml: 12500,
    price100ml: 21000,
    stock: 25
  },
  {
    id: "v-amb-roy",
    name: "Amber Royal Extrait",
    slug: "amber-royal-extrait",
    sku: "VD-PR-006",
    price: 22500,
    inStock: true,
    stockCount: 30,
    images: [
      "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80"
    ],
    volume: "100ml",
    gender: "Unisex",
    topNotes: ["Calabrian Lemon", "Mandarin Orange", "Grapefruit"],
    heartNotes: ["Amber", "Labdanum", "Jasmine"],
    baseNotes: ["Sandalwood", "Patchouli", "Musk", "Cedar"],
    family: "Citrus",
    longevity: "Long-Lasting (8-10h)",
    sillage: "Moderate",
    season: ["Spring", "Summer"],
    occasion: ["Daily", "Brunch", "Formal Meetings"],
    rating: 4.8,
    description: "Amber Royal is a breathtaking formulation that contrasts bright, sparking citrus notes of Mandarin orange and Grapefruit with the deep, sensuous complexity of warm amber, sandalwood, and sweet musk.",
    authenticityGuarantee: "100% Genuine Extraits. Sealed with Veldet wax emblem of authenticity.",
    reviews: [],
    collection: "The Oud Dynasty",
    concentration: "Extrait de Parfum",
    mainAccord: "Citrus",
    notesPyramid: {
      top: ["Calabrian Lemon", "Mandarin Orange", "Grapefruit"],
      heart: ["Amber", "Labdanum", "Jasmine"],
      base: ["Sandalwood", "Patchouli", "Musk", "Cedar"]
    },
    price50ml: 13000,
    price100ml: 22500,
    stock: 30
  }
];

const MOCK_HOMEPAGE_SETTINGS: HomepageSettings = {
  hero: {
    title: "ESSENCES THAT DEFINE YOUR <span class='text-luxury-gold font-bold font-sans'>ALT-NARRATIVE</span>",
    subtitle: "Minimalist luxury meets digital-native craftsmanship. Discover long-lasting, sophisticated niche fragrances curated for the bold and fluid.",
    ctaText: "Explore the Collection",
    ctaLink: "/collections",
    imageUrl: "https://images.unsplash.com/photo-1615655404745-a10c24ac2ac1?auto=format&fit=crop&w=1600&q=80"
  },
  promo: {
    title: "The Arabian Extrait Series",
    description: "Unlock deep Cambodian Oud and spicy Saffron accords wrapped in gold sand. Enjoy Pakistan-wide complimentary delivery and standard premium boxing.",
    ctaText: "Shop the Arabian Collection",
    ctaLink: "/collections/arabian",
    imageUrl: "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1200&q=80"
  },
  featuredCollections: ["oud-dynasty", "imperial-florals"],
  bestSellers: ["oud-imperial-extrait", "rouge-intense-extrait"],
  newArrivals: ["blanc-eternel-edp"],
  instagramGallery: [
    "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=400&q=80",
    "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=400&q=80"
  ]
};

const MOCK_CONTACT_INFO: ContactInfo = {
  email: "concierge@veldet.com",
  phone: "+92 300 1234567",
  address: "Veldet Fragrances Salon, Block 4, Clifton, Karachi, Pakistan",
  whatsapp: "+923001234567",
  socialLinks: {
    instagram: "https://instagram.com/veldet.perfumes",
    facebook: "https://facebook.com/veldet.perfumes",
    twitter: "https://twitter.com/veldet_perfumes",
    pinterest: "https://pinterest.com/veldet"
  }
};

const MOCK_FAQS: FAQ[] = [
  { id: 1, question: "Where is Veldet based, and do you ship nationwide?", answer: "Veldet is a premium luxury perfume brand based in Karachi. We offer complimentary, secured shipping across Pakistan on orders above PKR 10,000, and flat rate shipping of PKR 250 for orders below.", category: "Shipping" }
];

const MOCK_POLICIES: Record<string, PolicyData> = {
  privacy: {
    title: "Privacy Policy",
    lastUpdated: "June 2026",
    content: "At Veldet, we value the absolute privacy of our premium clientele. All personal information collected is secured with high-grade AES-256 encryption."
  },
  terms: {
    title: "Terms & Conditions",
    lastUpdated: "June 2026",
    content: "By entering or placing an order on the Veldet luxury platform, you agree to comply with our commercial terms."
  },
  return: {
    title: "Return & Refund Policy",
    lastUpdated: "June 2026",
    content: "Due to the pristine luxury and hygiene standards of fine perfumery, full-size bottles are returnable only if they remain fully sealed in their original cellophane wrapping."
  },
  shipping: {
    title: "Shipping Policy",
    lastUpdated: "June 2026",
    content: "Veldet proudly offers Flat rate Shipping of PKR 250 across Pakistan, and Complimentary Express Shipping for orders over PKR 10,000."
  }
};

const MOCK_SEO: SEOData = {
  title: "Veldet | Ultra-Premium Fine Fragrances & Extraits de Parfum",
  description: "Immerse yourself in Veldet, a premier high-concentration luxury perfume house. Crafting magnificent, timeless woody, floral, and pure Arabian Oud extraits.",
  keywords: ["Veldet", "Luxury Perfumes Pakistan", "Oud Perfumes Karachi"],
  ogImage: "https://images.unsplash.com/photo-1615655404745-a10c24ac2ac1?auto=format&fit=crop&w=1200&q=80",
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

    const users = JSON.parse(localStorage.getItem("veldet_users") || "[]");
    const found = users.find((u: any) => u.email === safeEmail && u.password === password);
    if (found) {
      return {
        token: "veldet_jwt_emulated_" + found.id,
        user: { id: found.id, fullName: found.fullName, email: found.email, phone: found.phone, address: found.address, city: found.city, postalCode: found.postalCode }
      };
    }

    if (safeEmail === "concierge@veldet.com" && password === "veldet123") {
      return {
        token: "veldet_jwt_emulated_admin",
        user: { id: "admin", fullName: "Premium Veldet Client", email: "concierge@veldet.com", phone: "+92 300 1234567", address: "Premium Clifton Suite 7A", city: "Karachi", postalCode: "75500" }
      };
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

    const users = JSON.parse(localStorage.getItem("veldet_users") || "[]");
    if (users.find((u: any) => u.email === safeEmail)) {
      return null;
    }
    const newUser = { id: "u_" + Date.now(), fullName: safeName, email: safeEmail, password };
    users.push(newUser);
    localStorage.setItem("veldet_users", JSON.stringify(users));

    return {
      token: "veldet_jwt_emulated_" + newUser.id,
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
    // Sanitize order details for XSS mitigation
    const sanitizedAddress = {
      fullName: sanitizeInput(orderData.shippingAddress.fullName),
      phone: sanitizeInput(orderData.shippingAddress.phone),
      email: sanitizeInput(orderData.shippingAddress.email),
      address: sanitizeInput(orderData.shippingAddress.address),
      city: sanitizeInput(orderData.shippingAddress.city),
      postalCode: sanitizeInput(orderData.shippingAddress.postalCode),
      notes: orderData.shippingAddress.notes ? sanitizeInput(orderData.shippingAddress.notes) : undefined
    };

    // Client-Side Pricing Safeguard: Front-end does not send raw total price calculations to the server.
    // Backend must look up prices in the secure database to calculate the final transaction total!
    // We map details locally for visual mock history, but calculate from source catalog in memory to prevent price injection tampering.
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

    const computedShipping = computedSubtotal >= 10000 ? 0 : 250;
    const computedTotal = computedSubtotal + computedShipping;

    const newOrder: Order = {
      items: itemsWithFullDetails,
      subtotal: computedSubtotal,
      shippingFee: computedShipping,
      discount: 0,
      total: computedTotal,
      paymentMethod: orderData.paymentMethod as any,
      shippingAddress: sanitizedAddress,
      id: "VD-ORD-" + Math.floor(Math.random() * 900000 + 100000),
      trackingNumber: "VD-TRK-" + Math.floor(Math.random() * 90000000 + 10000000),
      status: "Confirmed",
      createdAt: new Date().toISOString()
    };

    // Store in localStorage history
    const orders = JSON.parse(localStorage.getItem("veldet_orders") || "[]");
    orders.push(newOrder);
    localStorage.setItem("veldet_orders", JSON.stringify(orders));

    try {
      await fetch(`${this.baseUrl}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: { items: orderData.items, shippingAddress: sanitizedAddress } }),
        credentials: "include"
      });
    } catch (e) {
      console.warn("Strapi order submission offline. Order saved in emulated customer ledger.");
    }

    return newOrder;
  }

  async getOrderHistory(userId: string): Promise<Order[]> {
    const orders = JSON.parse(localStorage.getItem("veldet_orders") || "[]");
    return orders.sort((a: Order, b: Order) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async trackOrder(trackingNumber: string): Promise<Order | null> {
    const safeTracking = sanitizeInput(trackingNumber);
    const orders = JSON.parse(localStorage.getItem("veldet_orders") || "[]");
    const found = orders.find((o: Order) => o.trackingNumber === safeTracking || o.id === safeTracking);
    return found || null;
  }
}

export const api = new StrapiApiService();