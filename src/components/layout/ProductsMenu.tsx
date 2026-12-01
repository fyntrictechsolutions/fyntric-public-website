"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { useProducts } from "@/components/providers/ProductsProvider";
import { ProductMark } from "@/components/sections/products/ProductMark";
import { getProductPath } from "@/lib/products";

/**
 * Hover menu for the "Products" nav item. Clicking "Products" itself opens /products/;
 * hovering (or focusing) it drops down the list of products.
 */
export function ProductsMenu({ trigger }: { trigger: ReactNode }) {
  const products = useProducts().filter((product) => product.enabled);
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(true);
  };
  // A short delay so the menu doesn't close while the pointer crosses the gap.
  const hide = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 120);
  };
  const trialDays = Math.max(
    0,
    ...products.map((product) =>
      product.saas.enabled ? product.saas.trialDays : 0,
    ),
  );

  return (
    <div
      className="relative"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hide();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      {trigger}
      <ChevronDown
        aria-hidden
        className={`pointer-events-none absolute top-1/2 right-4 size-3.5 -translate-y-1/2 text-muted transition-transform duration-300 ${open ? "rotate-180" : ""}`}
      />

      <AnimatePresence>
        {open && products.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute top-full left-1/2 z-50 w-[26rem] -translate-x-1/2 pt-4"
          >
            <div className="overflow-hidden rounded-3xl border border-line bg-surface/95 shadow-2xl shadow-ink-900/15 backdrop-blur-2xl dark:bg-surface/95">
              <ul className="p-2">
                {products.map((product) => (
                  <li key={product.slug}>
                    <Link
                      href={getProductPath(product.slug)}
                      onClick={() => setOpen(false)}
                      className="group flex items-center gap-4 rounded-2xl p-3 transition-colors hover:bg-tint-strong"
                    >
                      <ProductMark product={product} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 font-display font-semibold text-foreground">
                          {product.name}
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-medium tracking-wide uppercase"
                            style={{
                              color: product.colors.deep,
                              background: `${product.colors.primary}22`,
                            }}
                          >
                            {product.category}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-sm text-muted">
                          {product.menuText}
                        </span>
                      </span>
                      <ArrowRight
                        aria-hidden
                        className="size-4 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/products/"
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-t border-line bg-tint px-5 py-3.5 text-sm transition-colors hover:bg-tint-strong"
              >
                <span className="text-muted">
                  {trialDays > 0
                    ? `${trialDays}-day free trial on every SaaS plan`
                    : "SaaS or full code handover"}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-accent">
                  All products <ArrowRight aria-hidden className="size-3.5" />
                </span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Product links under "Products" in the mobile menu. */
export function ProductsMobileList() {
  const products = useProducts().filter((product) => product.enabled);
  if (products.length === 0) return null;
  return (
    <ul className="mt-1 mb-3 grid gap-1 border-l border-line pl-4">
      {products.map((product) => (
        <li key={product.slug}>
          <Link
            href={getProductPath(product.slug)}
            className="flex items-center gap-3 py-1.5"
          >
            <ProductMark
              product={product}
              className="size-8 rounded-lg text-sm"
            />
            <span>
              <span className="block font-medium text-foreground">
                {product.name}
              </span>
              <span className="block text-xs text-muted">
                {product.menuText}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
