import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { CartItem, Product } from '@/lib/supabase';

interface CartContextValue {
  items: CartItem[];
  add: (product: Product, size: string) => void;
  remove: (slug: string, size: string) => void;
  setQty: (slug: string, size: string, qty: number) => void;
  clear: () => void;
  count: number;
  total: number;
}

const CartContext = createContext<CartContextValue | null>(null);

function load(): CartItem[] {
  try {
    const raw = localStorage.getItem('vvg-cart');
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(load);

  useEffect(() => {
    localStorage.setItem('vvg-cart', JSON.stringify(items));
  }, [items]);

  const add = (product: Product, size: string) => {
    setItems((prev) => {
      const i = prev.findIndex((it) => it.product.slug === product.slug && it.size === size);
      if (i >= 0) {
        const next = [...prev];
        next[i] = { ...next[i], qty: next[i].qty + 1 };
        return next;
      }
      return [...prev, { product, size, qty: 1 }];
    });
  };

  const remove = (slug: string, size: string) =>
    setItems((prev) => prev.filter((it) => !(it.product.slug === slug && it.size === size)));

  const setQty = (slug: string, size: string, qty: number) => {
    if (qty < 1) return;
    setItems((prev) =>
      prev.map((it) => (it.product.slug === slug && it.size === size ? { ...it, qty } : it))
    );
  };

  const clear = () => setItems([]);

  const count = items.reduce((s, it) => s + it.qty, 0);
  const total = items.reduce((s, it) => s + it.qty * it.product.price, 0);

  return (
    <CartContext.Provider value={{ items, add, remove, setQty, clear, count, total }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

export function formatVnd(n: number): string {
  return n.toLocaleString('vi-VN') + '₫';
}
