import type { WebsiteProduct } from "@/content/products";
import { cn } from "@/lib/cn";

/** The product's initial on a tile in its own colours. */
export function ProductMark({
  product,
  className,
}: {
  product: WebsiteProduct;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-11 shrink-0 place-items-center rounded-xl font-display text-lg font-semibold text-white shadow-lg",
        className,
      )}
      style={{
        background: `linear-gradient(135deg, ${product.colors.primary}, ${product.colors.deep})`,
        boxShadow: `0 10px 30px -12px ${product.colors.primary}`,
      }}
    >
      {product.name.charAt(0)}
    </span>
  );
}
