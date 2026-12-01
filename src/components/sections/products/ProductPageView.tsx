"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  MessageCircle,
  PlayCircle,
} from "lucide-react";
import {
  useProduct,
  useProducts,
} from "@/components/providers/ProductsProvider";
import { FaqSection } from "@/components/sections/shared/FaqSection";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import type { WebsiteProduct } from "@/content/products";
import { getProductPath } from "@/lib/products";
import { hasTrial, productThemeStyle, trialHref } from "@/lib/productLinks";
import { BuySection } from "./BuySection";
import { PricingSection } from "./PricingSection";
import { ProductMark } from "./ProductMark";
import { ProductVisual } from "./ProductVisual";
import { ProductIcon } from "./productIcons";

const ease = [0.22, 1, 0.36, 1] as const;

/** A product's page: hero, features, pricing (SaaS and code handover), buy form and FAQs, in the product's own colours. */
export function ProductPageView({ slug }: { slug: string }) {
  const product = useProduct(slug);
  if (!product || !product.enabled) return <ProductUnavailable />;

  return (
    <div className="product-theme" style={productThemeStyle(product)}>
      <ProductHero product={product} />
      <AudienceStrip product={product} />
      <FeatureGrid product={product} />
      <PricingSection product={product} />
      <BuySection product={product} />
      {product.faqs.length > 0 && (
        <FaqSection
          faqs={product.faqs}
          title={`Questions about ${product.name}`}
        />
      )}
      <OtherProducts current={product.slug} />
    </div>
  );
}

/** Pill button in the product's deep colour. */
export function ProductButton({
  href,
  children,
  external,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  const className =
    "group inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[var(--product-deep)] px-7 text-base font-medium text-white shadow-[0_12px_40px_-12px_var(--product)] transition-all duration-300 hover:-translate-y-0.5 hover:brightness-110";
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

function ProductHero({ product }: { product: WebsiteProduct }) {
  return (
    <section className="noise relative isolate overflow-hidden pt-36 pb-24 sm:pt-44 sm:pb-32">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
        <div className="absolute -top-48 left-1/3 h-[34rem] w-[50rem] -translate-x-1/2 animate-pulse-glow rounded-full bg-[var(--product-glow)] blur-[120px]" />
        <div className="absolute top-1/2 -right-40 h-[26rem] w-[26rem] rounded-full bg-[var(--product-soft)] blur-[100px]" />
      </div>

      <Container className="grid items-center gap-16 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <Breadcrumbs
              items={[
                { label: "Products", href: "/products/" },
                { label: product.name, href: getProductPath(product.slug) },
              ]}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease }}
            className="mt-10 flex items-center gap-3"
          >
            <ProductMark product={product} />
            <div>
              <p className="font-display text-xl font-semibold text-foreground">
                {product.name}
              </p>
              <p className="text-xs font-medium tracking-[0.18em] text-[var(--product-text)] uppercase">
                {product.category}
              </p>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.2, ease }}
            className="mt-8 text-4xl leading-[1.05] font-semibold tracking-tight sm:text-6xl"
          >
            {product.heroTitle}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.35, ease }}
            className="mt-7 max-w-xl text-lg leading-relaxed text-muted"
          >
            {product.heroText}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease }}
            className="mt-10 flex flex-wrap gap-4"
          >
            {hasTrial(product) ? (
              <ProductButton href={trialHref(product)} external>
                Start {product.saas.trialDays}-day free trial
                <ArrowUpRight
                  aria-hidden
                  className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </ProductButton>
            ) : (
              <ProductButton href="#buy">
                Get {product.name}
                <ArrowRight aria-hidden className="size-4" />
              </ProductButton>
            )}
            <a
              href="#pricing"
              className="inline-flex h-14 items-center gap-2 rounded-full border border-line-strong bg-tint px-7 font-medium text-foreground backdrop-blur transition-colors hover:bg-tint-strong"
            >
              See pricing
            </a>
            {product.demoUrl && (
              <a
                href={product.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-14 items-center gap-2 px-2 font-medium text-[var(--product-text)] hover:underline"
              >
                <PlayCircle aria-hidden className="size-5" /> Live demo
              </a>
            )}
          </motion.div>

          {product.highlights.length > 0 && (
            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.7 }}
              className="mt-10 flex flex-wrap gap-2"
            >
              {product.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--product-line)] bg-[var(--product-soft)] px-3.5 py-1.5 text-sm font-medium text-[var(--product-text)]"
                >
                  <Check aria-hidden className="size-3.5" /> {highlight}
                </li>
              ))}
            </motion.ul>
          )}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40, rotateX: 8 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 1, delay: 0.3, ease }}
          className="[perspective:1200px]"
        >
          <ProductVisual product={product} />
        </motion.div>
      </Container>
    </section>
  );
}

function AudienceStrip({ product }: { product: WebsiteProduct }) {
  if (product.audience.length === 0) return null;
  return (
    <div className="border-y border-line bg-tint">
      <Container className="flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:gap-8">
        <p className="shrink-0 text-xs font-semibold tracking-[0.18em] text-subtle uppercase">
          Built for
        </p>
        <ul className="flex flex-wrap gap-x-8 gap-y-3">
          {product.audience.map((item) => (
            <li
              key={item}
              className="flex items-center gap-2.5 font-medium text-foreground"
            >
              <span className="size-1.5 rounded-full bg-[var(--product)]" />
              {item}
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}

function FeatureGrid({ product }: { product: WebsiteProduct }) {
  return (
    <Section id="features">
      <Container>
        <div className="max-w-3xl">
          <Reveal>
            <p className="text-xs font-semibold tracking-[0.18em] text-[var(--product-text)] uppercase">
              Features
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-5 text-3xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
              Everything {product.name} does for you
            </h2>
          </Reveal>
        </div>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {product.features.map((feature, index) => {
            return (
              <Reveal as="li" key={feature.title} delay={(index % 3) * 0.07}>
                <div className="group relative h-full overflow-hidden rounded-3xl border border-line bg-surface p-7 shadow-[var(--theme-card-shadow)] transition-all duration-500 hover:-translate-y-1 hover:border-[var(--product-line)] dark:bg-surface/60">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -top-24 -right-24 size-48 rounded-full bg-[var(--product-glow)] opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
                  />
                  <span className="relative grid size-12 place-items-center rounded-2xl bg-[var(--product-soft)] text-[var(--product-text)] transition-colors duration-500 group-hover:bg-[var(--product-deep)] group-hover:text-white">
                    <ProductIcon
                      name={feature.icon}
                      aria-hidden
                      className="size-6"
                    />
                  </span>
                  <h3 className="relative mt-6 text-lg font-semibold">
                    {feature.title}
                  </h3>
                  <p className="relative mt-2 leading-relaxed text-muted">
                    {feature.text}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}

function OtherProducts({ current }: { current: string }) {
  const others = useProducts().filter(
    (product) => product.enabled && product.slug !== current,
  );
  if (others.length === 0) return null;
  return (
    <Section className="pt-0 sm:pt-0">
      <Container>
        <Reveal>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            More from Fyntric Tech
          </h2>
        </Reveal>
        <ul className="mt-8 grid gap-5 md:grid-cols-2">
          {others.map((product, index) => (
            <Reveal as="li" key={product.slug} delay={index * 0.07}>
              <Link
                href={getProductPath(product.slug)}
                className="group flex items-center gap-5 rounded-3xl border border-line bg-surface p-6 shadow-[var(--theme-card-shadow)] transition-all hover:-translate-y-0.5 dark:bg-surface/60"
              >
                <ProductMark
                  product={product}
                  className="size-14 rounded-2xl text-xl"
                />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg font-semibold text-foreground">
                    {product.name}
                  </span>
                  <span className="block text-muted">{product.menuText}</span>
                </span>
                <ArrowRight
                  aria-hidden
                  className="size-5 text-subtle transition-transform group-hover:translate-x-1 group-hover:text-foreground"
                />
              </Link>
            </Reveal>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

function ProductUnavailable() {
  return (
    <section className="pt-44 pb-32">
      <Container className="max-w-2xl text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
          This product isn&apos;t available right now
        </h1>
        <p className="mt-6 text-lg text-muted">
          Have a look at our other products, or talk to us about what you need.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link
            href="/products/"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-500 px-6 font-medium text-white"
          >
            All products <ArrowRight aria-hidden className="size-4" />
          </Link>
          <Link
            href="/contact/"
            className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 font-medium text-foreground"
          >
            <MessageCircle aria-hidden className="size-4" /> Contact us
          </Link>
        </div>
      </Container>
    </section>
  );
}
