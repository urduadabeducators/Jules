import React, { createContext, useContext, useState, useEffect } from "react";
import { Product } from "../services/api";

export interface CartItem {
  product: Product;
  quantity: number;
  selectedVolume: string;
}

interface Coupon {
  code: string;
  discountPercentage: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity?: number, volume?: string) => void;
  removeFromCart: (productId: string | number, volume: string) => void;
  updateQuantity: (productId: string | number, volume: string, qty: number) => void;
  clearCart: () => void;
  coupon: Coupon | null;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  isCartDrawerOpen: boolean;
  setCartDrawerOpen: (isOpen: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const COUPONS: Coupon[] = [
  { code: "VELDET10", discountPercentage: 10 },
  { code: "VELDETGOLD", discountPercentage: 15 },
  { code: "EIDLUXURY", discountPercentage: 20 }
];

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);

  // Load cart from LocalStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("veldet_cart");
    if (stored) {
      try {
        setCartItems(JSON.parse(stored));
      } catch (e) {
        console.error("Failed loading cart from localstorage", e);
      }
    }
  }, []);

  // Save cart to LocalStorage
  const saveCart = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem("veldet_cart", JSON.stringify(items));
  };

  const addToCart = (product: Product, quantity = 1, volume?: string) => {
    const vol = volume || product.volume || "100ml";
    const existingIndex = cartItems.findIndex(
      item => item.product.id === product.id && item.selectedVolume === vol
    );

    let updated: CartItem[];
    if (existingIndex > -1) {
      updated = [...cartItems];
      updated[existingIndex].quantity += quantity;
    } else {
      updated = [...cartItems, { product, quantity, selectedVolume: vol }];
    }
    saveCart(updated);

    // Automatically reveal premium slide-out Cart Drawer when adding to cart!
    setCartDrawerOpen(true);
  };

  const removeFromCart = (productId: string | number, volume: string) => {
    const updated = cartItems.filter(
      item => !(item.product.id === productId && item.selectedVolume === volume)
    );
    saveCart(updated);
  };

  const updateQuantity = (productId: string | number, volume: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, volume);
      return;
    }
    const updated = cartItems.map(item => {
      if (item.product.id === productId && item.selectedVolume === volume) {
        return { ...item, quantity: qty };
      }
      return item;
    });
    saveCart(updated);
  };

  const clearCart = () => {
    saveCart([]);
    setCoupon(null);
  };

  const applyCoupon = (code: string): boolean => {
    const cleanCode = code.trim().toUpperCase();
    const found = COUPONS.find(c => c.code === cleanCode);
    if (found) {
      setCoupon(found);
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setCoupon(null);
  };

  // Calculations: Flat shipping PKR 250, Free shipping above PKR 10,000
  const subtotal = cartItems.reduce((acc, item) => {
    const itemPrice = item.product.salePrice || item.product.price;
    return acc + itemPrice * item.quantity;
  }, 0);

  const discountAmount = coupon ? Math.round(subtotal * (coupon.discountPercentage / 100)) : 0;
  const shippingFee = subtotal === 0 ? 0 : subtotal >= 10000 ? 0 : 250;
  const total = subtotal - discountAmount + shippingFee;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        coupon,
        applyCoupon,
        removeCoupon,
        subtotal,
        discountAmount,
        shippingFee,
        total,
        isCartDrawerOpen,
        setCartDrawerOpen
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};