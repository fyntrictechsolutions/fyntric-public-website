import {
  DEFAULT_WEBSITE_PRODUCTS,
  withDefaults,
  type WebsiteProduct,
} from "@/content/products";

/**
 * Product content comes from the ERP (Admin → Website products), stored in Firestore at
 * websiteProducts/{slug}. Firestore's REST API is read directly (no SDK, no key): the collection
 * is publicly readable and only ERP admins can write it.
 *
 * It's read twice: once when the site is built (so the static HTML and SEO tags carry the
 * latest content) and again in the browser on every visit (so ERP changes show without a rebuild).
 * If the ERP can't be reached, the built-in content in src/content/products.ts is used.
 */
export const PRODUCTS_API =
  process.env.NEXT_PUBLIC_PRODUCTS_API ??
  "https://firestore.googleapis.com/v1/projects/fyntric-erp/databases/(default)/documents/websiteProducts";

type FirestoreValue = {
  nullValue?: null;
  booleanValue?: boolean;
  integerValue?: string;
  doubleValue?: number;
  stringValue?: string;
  timestampValue?: string;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
};

type FirestoreDocument = {
  name: string;
  fields?: Record<string, FirestoreValue>;
};

/** Turns Firestore's typed REST values into plain JSON. */
function decode(value: FirestoreValue): unknown {
  if ("stringValue" in value) return value.stringValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("timestampValue" in value) return value.timestampValue;
  if ("arrayValue" in value)
    return (value.arrayValue?.values ?? []).map(decode);
  if ("mapValue" in value) return decodeFields(value.mapValue?.fields);
  return null;
}

function decodeFields(
  fields: Record<string, FirestoreValue> | undefined,
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(fields ?? {}).map(([key, value]) => [key, decode(value)]),
  );
}

/** Saved products from the ERP, keyed by slug. Throws if the ERP can't be reached. */
export async function fetchSavedProducts(
  init?: RequestInit & { timeoutMs?: number },
): Promise<Map<string, Partial<WebsiteProduct>>> {
  const { timeoutMs = 8000, ...rest } = init ?? {};
  const response = await fetch(`${PRODUCTS_API}?pageSize=50`, {
    ...rest,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok)
    throw new Error(`Products request failed: ${response.status}`);
  const body = (await response.json()) as { documents?: FirestoreDocument[] };
  const saved = new Map<string, Partial<WebsiteProduct>>();
  for (const document of body.documents ?? []) {
    const slug = document.name.split("/").pop() ?? "";
    saved.set(slug, decodeFields(document.fields) as Partial<WebsiteProduct>);
  }
  return saved;
}

/**
 * Every product the site knows about (enabled or not), with ERP content laid over the built-in content.
 * Only products listed in src/content/products.ts get a page, because pages are generated at build time.
 */
export function mergeProducts(
  saved: Map<string, Partial<WebsiteProduct>>,
): WebsiteProduct[] {
  return DEFAULT_WEBSITE_PRODUCTS.map((base) =>
    withDefaults(saved.get(base.slug), base),
  ).sort((a, b) => a.order - b.order);
}

let buildCatalog: Promise<WebsiteProduct[]> | null = null;

/** Product catalogue for the static build. Fetched once per build; falls back to the built-in content. */
export function getProductCatalog(): Promise<WebsiteProduct[]> {
  buildCatalog ??= fetchSavedProducts({ cache: "force-cache" })
    .then(mergeProducts)
    .catch((error: unknown) => {
      console.warn(
        `[products] Using built-in product content: ${String(error)}`,
      );
      return mergeProducts(new Map());
    });
  return buildCatalog;
}

export function getProductPath(slug: string): string {
  return `/products/${slug}/`;
}

const CURRENCY_LOCALE: Record<WebsiteProduct["currency"], string> = {
  INR: "en-IN",
  AED: "en-AE",
  USD: "en-US",
};

/** "₹1,20,000", or null when there's no price. */
export function formatPrice(
  amount: number | null | undefined,
  currency: WebsiteProduct["currency"],
): string | null {
  if (amount == null || !Number.isFinite(amount)) return null;
  return new Intl.NumberFormat(CURRENCY_LOCALE[currency] ?? "en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
