
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";
import { ProductsProvider } from "@/components/providers/ProductsProvider";
import { getProductCatalog } from "@/lib/products";

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const products = await getProductCatalog();

  return (
    <ProductsProvider initial={products}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[70] focus:rounded-full focus:bg-brand-500 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>

      <ScrollProgress />

      <Header />

      <main id="main">
        {children}
      </main>

      <Footer />

      <WhatsAppButton />
    </ProductsProvider>
  );
}

