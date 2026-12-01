"use client";

import Link from "next/link";
import { ArrowRight, Check, Clock, Cloud, Code2 } from "lucide-react";
import { useProducts } from "@/components/providers/ProductsProvider";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { WebsiteProduct } from "@/content/products";
import { cn } from "@/lib/cn";
import { getProductPath } from "@/lib/products";
import { hasTrial, productThemeStyle, trialHref } from "@/lib/productLinks";
import { ProductMark } from "./ProductMark";
import { ProductVisual } from "./ProductVisual";
import { ProductIcon } from "./productIcons";

/** Every enabled product as a large card in its own colours, then the two ways to buy. */
export function ProductsOverview() {
  const products = useProducts().filter((product) => product.enabled);
  const trialDays = Math.max(
    0,
    ...products.map((product) =>
      hasTrial(product) ? product.saas.trialDays : 0,
    ),
  );

  return (
    <>
      <Section className="pt-0 sm:pt-0">
        <Container className="space-y-10">
          {products.length === 0 && (
            <p className="text-center text-lg text-muted">
              New products are on the way. Contact us to hear more.
            </p>
          )}
          {products.map((product, index) => (
            <ProductShowcase
              key={product.slug}
              product={product}
              flip={index % 2 === 1}
            />
          ))}
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeading
            align="center"
            eyebrow="How to buy"
            title={
              <>
                Rent it or <span className="text-gradient">own it</span>
              </>
            }
            description="Every product is available both ways. Start on a subscription and move to your own server later if you need to."
          />
          <div className="mt-14 grid gap-5 md:grid-cols-2">
            <Reveal>
              <BuyMode
                icon={Cloud}
                title="SaaS subscription"
                text="We host, secure, back up and update it. Pay monthly or yearly and add users as your team grows."
                points={[
                  trialDays > 0
                    ? `${trialDays}-day free trial`
                    : "Quick start, nothing to install",
                  "No servers to manage",
                  "New features as they ship",
                ]}
              />
            </Reveal>
            <Reveal delay={0.08}>
              <BuyMode
                icon={Code2}
                title="Code handover"
                text="Pay once. We install it on your server or cloud, brand it as yours and hand over the source code."
                points={[
                  "Your data stays on your server",
                  "Full source code of the release",
                  "One year of free support",
                ]}
              />
            </Reveal>
          </div>
          {trialDays > 0 && (
            <Reveal delay={0.12}>
              <p className="mx-auto mt-10 flex w-fit items-center gap-2 rounded-full border border-line bg-tint px-5 py-2.5 text-sm font-medium text-foreground">
                <Clock aria-hidden className="size-4 text-accent" /> Try any
                product free for {trialDays} days before you subscribe.
              </p>
            </Reveal>
          )}
        </Container>
      </Section>
    </>
  );
}

function ProductShowcase({
  product,
  flip,
}: {
  product: WebsiteProduct;
  flip: boolean;
}) {
  return (
    <Reveal>
      <article
        className="product-theme group relative isolate overflow-hidden rounded-[2.5rem] border border-line bg-surface shadow-[var(--theme-card-shadow)] transition-colors duration-500 hover:border-[var(--product-line)] dark:bg-surface/60"
        style={productThemeStyle(product)}
      >
        <div
          aria-hidden
          className={cn(
            "absolute -top-40 -z-10 h-96 w-[36rem] rounded-full bg-[var(--product-glow)] blur-[110px]",
            flip ? "-left-20" : "-right-20",
          )}
        />
        <div
          className={cn(
            "grid items-center gap-12 p-8 sm:p-12 lg:grid-cols-2 lg:p-16",
            flip && "lg:[&>*:first-child]:order-2",
          )}
        >
          <div>
            <div className="flex items-center gap-4">
              <ProductMark
                product={product}
                className="size-14 rounded-2xl text-2xl"
              />
              <div>
                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  {product.name}
                </h2>
                <p className="text-xs font-semibold tracking-[0.18em] text-[var(--product-text)] uppercase">
                  {product.category}
                </p>
              </div>
            </div>
            <p className="mt-6 text-lg leading-relaxed text-muted">
              {product.heroText}
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {product.features.slice(0, 4).map((feature) => {
                return (
                  <li
                    key={feature.title}
                    className="flex items-center gap-3 font-medium text-foreground"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--product-soft)] text-[var(--product-text)]">
                      <ProductIcon
                        name={feature.icon}
                        aria-hidden
                        className="size-4"
                      />
                    </span>
                    {feature.title}
                  </li>
                );
              })}
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href={getProductPath(product.slug)}
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--product-deep)] px-6 font-medium text-white shadow-[0_12px_40px_-12px_var(--product)] transition-all hover:-translate-y-0.5 hover:brightness-110"
              >
                Explore {product.name}{" "}
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              {hasTrial(product) && (
                <a
                  href={trialHref(product)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-[var(--product-text)] hover:underline"
                >
                  Start {product.saas.trialDays}-day free trial
                </a>
              )}
            </div>
          </div>
          <div className="hidden sm:block">
            <ProductVisual product={product} />
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function BuyMode({
  icon: Icon,
  title,
  text,
  points,
}: {
  icon: typeof Cloud;
  title: string;
  text: string;
  points: string[];
}) {
  return (
    <div className="glass h-full rounded-3xl p-8">
      <span className="grid size-12 place-items-center rounded-2xl bg-brand-500/10 text-accent">
        <Icon aria-hidden className="size-6" />
      </span>
      <h3 className="mt-6 text-2xl font-semibold">{title}</h3>
      <p className="mt-3 leading-relaxed text-muted">{text}</p>
      <ul className="mt-6 space-y-3">
        {points.map((point) => (
          <li key={point} className="flex gap-3 text-body">
            <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}
