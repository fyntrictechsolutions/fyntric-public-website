import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getServicePath, services } from "@/content/services";
import { getProductCatalog, getProductPath } from "@/lib/products";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["/", "/services/", "/products/", "/about/", "/contact/"];
  const serviceRoutes = services.map((service) => getServicePath(service.slug));
  const productRoutes = (await getProductCatalog()).filter((product) => product.enabled).map((product) => getProductPath(product.slug));

  return [...staticRoutes, ...serviceRoutes, ...productRoutes].map((path) => ({
    url: `${siteConfig.url}${path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : path.startsWith("/services/") || path.startsWith("/products/") ? 0.8 : 0.6,
  }));
}
