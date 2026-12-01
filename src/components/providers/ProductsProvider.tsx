"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { WebsiteProduct } from "@/content/products";
import { fetchSavedProducts, mergeProducts } from "@/lib/products";

const ProductsContext = createContext<WebsiteProduct[] | null>(null);

/**
 * Holds the product catalogue. Starts with the content baked in at build time,
 * then refreshes from the ERP once per visit so admins' changes show without a rebuild.
 */
export function ProductsProvider({
  initial,
  children,
}: {
  initial: WebsiteProduct[];
  children: ReactNode;
}) {
  const [products, setProducts] = useState(initial);

  useEffect(() => {
    let active = true;
    fetchSavedProducts({ cache: "no-store" })
      .then((saved) => {
        if (active) setProducts(mergeProducts(saved));
      })
      .catch(() => {
        // Keep the build-time content.
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ProductsContext.Provider value={products}>
      {children}
    </ProductsContext.Provider>
  );
}

/** All known products, enabled or not, in menu order. */
export function useProducts(): WebsiteProduct[] {
  const products = useContext(ProductsContext);
  if (!products)
    throw new Error("useProducts must be used inside ProductsProvider");
  return products;
}

/** One product by slug, live. */
export function useProduct(slug: string): WebsiteProduct | undefined {
  return useProducts().find((product) => product.slug === slug);
}
