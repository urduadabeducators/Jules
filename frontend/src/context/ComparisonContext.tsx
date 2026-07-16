import React, { createContext, useContext, useState } from "react";
import { Product } from "../services/api";

interface ComparisonContextType {
  comparedProducts: Product[];
  addToCompare: (product: Product) => boolean; // returns true if added, false if limit reached
  removeFromCompare: (productId: string | number) => void;
  clearCompare: () => void;
  isInCompare: (productId: string | number) => boolean;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const ComparisonContext = createContext<ComparisonContextType | undefined>(undefined);

export const ComparisonProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [comparedProducts, setComparedProducts] = useState<Product[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const addToCompare = (product: Product): boolean => {
    if (comparedProducts.some(p => p.id === product.id)) {
      return true; // Already added
    }
    if (comparedProducts.length >= 3) {
      return false; // Limit of 3 reached
    }
    setComparedProducts([...comparedProducts, product]);
    setIsOpen(true);
    return true;
  };

  const removeFromCompare = (productId: string | number) => {
    setComparedProducts(comparedProducts.filter(p => p.id !== productId));
  };

  const clearCompare = () => {
    setComparedProducts([]);
  };

  const isInCompare = (productId: string | number): boolean => {
    return comparedProducts.some(p => p.id === productId);
  };

  return (
    <ComparisonContext.Provider
      value={{
        comparedProducts,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isInCompare,
        isOpen,
        setIsOpen
      }}
    >
      {children}
    </ComparisonContext.Provider>
  );
};

export const useCompare = () => {
  const context = useContext(ComparisonContext);
  if (!context) throw new Error("useCompare must be used within a ComparisonProvider");
  return context;
};