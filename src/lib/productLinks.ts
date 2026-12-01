import type { WebsiteProduct } from "@/content/products";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

/** Style props that apply a product's colour theme to everything inside (see .product-theme in globals.css). */
export function productThemeStyle(
  product: WebsiteProduct,
): React.CSSProperties {
  return {
    "--product": product.colors.primary,
    "--product-deep": product.colors.deep,
  } as React.CSSProperties;
}

export function hasTrial(product: WebsiteProduct): boolean {
  return product.saas.enabled && product.saas.trialDays > 0;
}

/** Where "Start free trial" goes: the product's sign-up page if set, otherwise a WhatsApp message. */
export function trialHref(product: WebsiteProduct): string {
  if (product.trialUrl) return product.trialUrl;
  return buildWhatsAppUrl(
    `Hi Fyntric Tech, I'd like to start the ${product.saas.trialDays}-day free trial of ${product.name}.`,
  );
}

/** WhatsApp link to buy a product, e.g. "SalesMate – Business plan (SaaS, billed yearly)". */
export function buyHref(product: WebsiteProduct, option: string): string {
  return buildWhatsAppUrl(
    `Hi Fyntric Tech, I'd like to buy ${product.name}: ${option}.`,
  );
}
