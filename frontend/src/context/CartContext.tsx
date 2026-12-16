"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const CART_STORAGE_KEY = "hnshop_cart_v1";

export interface CartItem {
  productId: number | string;
  title: string;
  slug?: string;
  sku?: string | null;
  price: number;
  salePrice?: number | null;
  imageUrl?: string | null;
  quantity: number;
  maxStock?: number | null;
}

export interface AddToCartInput {
  productId: number | string;
  title: string;
  slug?: string;
  sku?: string | null;
  price: number;
  salePrice?: number | null;
  imageUrl?: string | null;
  quantity?: number;
  maxStock?: number | null;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  lastAddedItem: CartItem | null;
  addItem: (input: AddToCartInput) => void;
  updateQuantity: (productId: number | string, quantity: number) => void;
  removeItem: (productId: number | string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function getEffectiveUnitPrice(item: {
  price: number;
  salePrice?: number | null;
}): number {
  if (
    typeof item.salePrice === "number" &&
    item.salePrice > 0 &&
    item.salePrice < item.price
  ) {
    return item.salePrice;
  }
  return Math.max(0, Number(item.price) || 0);
}

function readCartFromStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x) => x && x.productId !== undefined && Number(x.quantity) > 0,
    );
  } catch {
    return [];
  }
}

function writeCartToStorage(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [lastAddedItem, setLastAddedItem] = useState<CartItem | null>(null);

  useEffect(() => {
    setItems(readCartFromStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    writeCartToStorage(items);
  }, [items, hydrated]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CART_STORAGE_KEY) {
        setItems(readCartFromStorage());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addItem = useCallback((input: AddToCartInput) => {
    const addQty = Math.max(1, Number(input.quantity) || 1);
    setItems((prev) => {
      const idx = prev.findIndex(
        (it) => String(it.productId) === String(input.productId),
      );
      if (idx >= 0) {
        const existing = prev[idx];
        const cap =
          typeof input.maxStock === "number" && input.maxStock > 0
            ? input.maxStock
            : typeof existing.maxStock === "number" && existing.maxStock > 0
              ? existing.maxStock
              : undefined;
        const nextQty = cap
          ? Math.min(cap, existing.quantity + addQty)
          : existing.quantity + addQty;
        const updated: CartItem = {
          ...existing,
          title: input.title || existing.title,
          slug: input.slug ?? existing.slug,
          sku: input.sku ?? existing.sku,
          price: input.price ?? existing.price,
          salePrice: input.salePrice ?? existing.salePrice,
          imageUrl: input.imageUrl ?? existing.imageUrl,
          maxStock: cap ?? existing.maxStock,
          quantity: nextQty,
        };
        setLastAddedItem(updated);
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }

      const cap =
        typeof input.maxStock === "number" && input.maxStock > 0
          ? input.maxStock
          : undefined;
      const created: CartItem = {
        productId: input.productId,
        title: input.title,
        slug: input.slug,
        sku: input.sku ?? null,
        price: Math.max(0, Number(input.price) || 0),
        salePrice: input.salePrice ?? null,
        imageUrl: input.imageUrl ?? null,
        quantity: cap ? Math.min(cap, addQty) : addQty,
        maxStock: cap ?? null,
      };
      setLastAddedItem(created);
      return [...prev, created];
    });
  }, []);

  const updateQuantity = useCallback(
    (productId: number | string, quantity: number) => {
      setItems((prev) => {
        if (quantity <= 0) {
          return prev.filter(
            (it) => String(it.productId) !== String(productId),
          );
        }
        return prev.map((it) => {
          if (String(it.productId) !== String(productId)) return it;
          const cap =
            typeof it.maxStock === "number" && it.maxStock > 0
              ? it.maxStock
              : undefined;
          return {
            ...it,
            quantity: cap
              ? Math.min(cap, Math.floor(quantity))
              : Math.floor(quantity),
          };
        });
      });
    },
    [],
  );

  const removeItem = useCallback((productId: number | string) => {
    setItems((prev) =>
      prev.filter((it) => String(it.productId) !== String(productId)),
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setLastAddedItem(null);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, it) => sum + (Number(it.quantity) || 0), 0),
    [items],
  );

  const totalAmount = useMemo(
    () =>
      items.reduce(
        (sum, it) =>
          sum + getEffectiveUnitPrice(it) * (Number(it.quantity) || 0),
        0,
      ),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      totalAmount,
      lastAddedItem,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalItems,
      totalAmount,
      lastAddedItem,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart phải được dùng bên trong <CartProvider>");
  }
  return ctx;
}
