import { notFound } from "next/navigation";
import { ProductPageView } from "@/components/sections/products/ProductPageView";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";
import { DEFAULT_WEBSITE_PRODUCTS } from "@/content/products";
import { absoluteUrl, buildMetadata } from "@/lib/metadata";
import { getProductCatalog, getProductPath } from "@/lib/products";

export const dynamicParams = false;

/** One page per product in src/content/products.ts. Products turned off in the ERP show a "not available" message. */
export function generateStaticParams() {
  return DEFAULT_WEBSITE_PRODUCTS.map((product) => ({ slug: product.slug }));
}

async function findProduct(slug: string) {
  return (await getProductCatalog()).find((product) => product.slug === slug);
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product) return {};
  const metadata = buildMetadata({
    ...product.seo,
    path: getProductPath(product.slug),
  });
  return product.enabled ? metadata : { ...metadata, robots: { index: false } };
}

export default async function ProductPage({
  params,
}: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const product = await findProduct(slug);
  if (!product) notFound();

  return (
    <>
      <ProductPageView slug={product.slug} />
      {product.enabled && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: product.name,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web, Android, iOS",
            description: product.seo.description,
            url: absoluteUrl(getProductPath(product.slug)),
            publisher: {
              "@type": "Organization",
              name: siteConfig.legalName,
              url: siteConfig.url,
            },
          }}
        />
      )}
    </>
  );
}
