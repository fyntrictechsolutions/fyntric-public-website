import { ProductsOverview } from "@/components/sections/products/ProductsOverview";
import { CtaBanner } from "@/components/sections/shared/CtaBanner";
import { PageHero } from "@/components/sections/shared/PageHero";
import { JsonLd } from "@/components/seo/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { absoluteUrl, buildMetadata } from "@/lib/metadata";
import { getProductCatalog, getProductPath } from "@/lib/products";

export const metadata = buildMetadata({
  title: "Software Products | SaaS & Source Code | Fyntric Tech",
  description:
    "Ready-made business software from Fyntric Tech: SalesMate for field sales teams, Fastaurant for restaurants and Connectrick CRM. Subscribe as SaaS with a free trial, or buy with full code handover.",
  path: "/products/",
});

export default async function ProductsPage() {
  const products = (await getProductCatalog()).filter(
    (product) => product.enabled,
  );

  return (
    <>
      <PageHero
        eyebrow="Products"
        title="Ready-made software that runs your business"
        description="Proven products we build and support ourselves. Subscribe and start in days, or own the source code on your own server."
        breadcrumbs={[{ label: "Products", href: "/products/" }]}
      >
        <ButtonLink href="#products" size="lg" withArrow>
          Explore products
        </ButtonLink>
        <ButtonLink href="/contact/" size="lg" variant="secondary">
          Talk to us
        </ButtonLink>
      </PageHero>

      <div id="products" className="scroll-mt-24">
        <ProductsOverview />
      </div>

      <CtaBanner
        heading="Need something these products don't cover?"
        text="We also build custom software. Tell us what you need and we'll suggest the right approach."
      />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: `${siteConfig.name} products`,
          itemListElement: products.map((product, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: product.name,
            url: absoluteUrl(getProductPath(product.slug)),
          })),
        }}
      />
    </>
  );
}
