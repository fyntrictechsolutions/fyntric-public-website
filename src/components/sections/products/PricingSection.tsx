"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, Cloud, Code2, MessageCircle } from "lucide-react";
import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import type { SaasPlan, WebsiteProduct } from "@/content/products";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/products";
import { buyHref, hasTrial, trialHref } from "@/lib/productLinks";

type Mode = "saas" | "handover";
type Billing = "monthly" | "yearly";

/** Pricing with a switch between SaaS subscription and code handover (each can be turned off in the ERP). */
export function PricingSection({ product }: { product: WebsiteProduct }) {
  const modes = (["saas", "handover"] as Mode[]).filter(
    (mode) => product[mode].enabled,
  );
  const [picked, setPicked] = useState<Mode | null>(null);
  const mode = picked && modes.includes(picked) ? picked : modes[0];
  if (!mode) return null;

  return (
    <Section id="pricing" className="scroll-mt-20">
      <Container>
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <p className="text-xs font-semibold tracking-[0.18em] text-[var(--product-text)] uppercase">
              Pricing
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="mt-5 text-3xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
              Two ways to get {product.name}
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mt-5 text-lg text-muted">
              Subscribe and we run it for you in the cloud, or buy it once and
              get the full source code on your own server.
            </p>
          </Reveal>
        </div>

        {modes.length > 1 && (
          <Reveal delay={0.2} className="mt-10 flex justify-center">
            <div
              role="tablist"
              aria-label="How to buy"
              className="inline-flex rounded-full border border-line bg-tint p-1.5"
            >
              {modes.map((value) => {
                const Icon = value === "saas" ? Cloud : Code2;
                const active = value === mode;
                return (
                  <button
                    key={value}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPicked(value)}
                    className={cn(
                      "relative inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors sm:px-6",
                      active
                        ? "text-white"
                        : "text-muted hover:text-foreground",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={`pricing-mode-${product.slug}`}
                        className="absolute inset-0 rounded-full bg-[var(--product-deep)]"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                      />
                    )}
                    <Icon aria-hidden className="relative size-4" />
                    <span className="relative">
                      {value === "saas" ? "SaaS subscription" : "Code handover"}
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12"
          >
            {mode === "saas" ? (
              <SaasPlans product={product} />
            ) : (
              <Handover product={product} />
            )}
          </motion.div>
        </AnimatePresence>

        {product.priceNote && (
          <p className="mt-8 text-center text-sm text-subtle">
            {product.priceNote}
          </p>
        )}
      </Container>
    </Section>
  );
}

function SaasPlans({ product }: { product: WebsiteProduct }) {
  const plans = product.saas.plans;
  const hasMonthly = plans.some((plan) => plan.monthlyPrice != null);
  const hasYearly = plans.some((plan) => plan.yearlyPrice != null);
  const [billing, setBilling] = useState<Billing>(
    hasYearly || !hasMonthly ? "yearly" : "monthly",
  );
  const trial = hasTrial(product);

  return (
    <div>
      <div className="mb-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
        {trial && (
          <p className="inline-flex items-center gap-2 rounded-full bg-[var(--product-soft)] px-4 py-2 text-sm font-medium text-[var(--product-text)]">
            <Clock aria-hidden className="size-4" /> Every plan starts with a{" "}
            {product.saas.trialDays}-day free trial
          </p>
        )}
        {hasMonthly && hasYearly && (
          <div className="inline-flex rounded-full border border-line p-1 text-sm">
            {(["monthly", "yearly"] as Billing[]).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={billing === value}
                onClick={() => setBilling(value)}
                className={cn(
                  "rounded-full px-4 py-1.5 font-medium capitalize transition-colors",
                  billing === value
                    ? "bg-foreground text-background"
                    : "text-muted hover:text-foreground",
                )}
              >
                {value}
              </button>
            ))}
          </div>
        )}
      </div>

      <ul
        className={cn(
          "grid gap-5",
          plans.length >= 3
            ? "lg:grid-cols-3"
            : plans.length === 2
              ? "md:grid-cols-2"
              : "mx-auto max-w-md",
        )}
      >
        {plans.map((plan, index) => (
          <Reveal as="li" key={plan.name} delay={index * 0.07}>
            <PlanCard
              product={product}
              plan={plan}
              billing={billing}
              trial={trial}
            />
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

function planPrice(
  plan: SaasPlan,
  billing: Billing,
): { amount: number | null; per: string } {
  if (billing === "yearly" && plan.yearlyPrice != null)
    return { amount: plan.yearlyPrice, per: "/ year" };
  if (billing === "monthly" && plan.monthlyPrice != null)
    return { amount: plan.monthlyPrice, per: "/ month" };
  // Fall back to whichever price the plan has.
  if (plan.yearlyPrice != null)
    return { amount: plan.yearlyPrice, per: "/ year" };
  if (plan.monthlyPrice != null)
    return { amount: plan.monthlyPrice, per: "/ month" };
  return { amount: null, per: "" };
}

function PlanCard({
  product,
  plan,
  billing,
  trial,
}: {
  product: WebsiteProduct;
  plan: SaasPlan;
  billing: Billing;
  trial: boolean;
}) {
  const { amount, per } = planPrice(plan, billing);
  const price = formatPrice(amount, product.currency);
  const option = `${plan.name} plan (SaaS${per ? `, billed ${per === "/ year" ? "yearly" : "monthly"}` : ""})`;

  return (
    <div
      className={cn(
        "relative flex h-full flex-col rounded-3xl border bg-surface p-8 shadow-[var(--theme-card-shadow)] dark:bg-surface/60",
        plan.highlighted
          ? "border-[var(--product)] ring-1 ring-[var(--product)]"
          : "border-line",
      )}
    >
      {plan.highlighted && (
        <span className="absolute -top-3 left-8 rounded-full bg-[var(--product-deep)] px-3 py-1 text-xs font-semibold text-white">
          Most popular
        </span>
      )}
      <h3 className="text-xl font-semibold">{plan.name}</h3>
      {plan.description && (
        <p className="mt-2 text-muted">{plan.description}</p>
      )}
      <p className="mt-6 flex items-baseline gap-1.5">
        {price ? (
          <>
            <span className="font-display text-4xl font-semibold tracking-tight text-foreground">
              {price}
            </span>
            <span className="text-muted">{per}</span>
          </>
        ) : (
          <span className="font-display text-2xl font-semibold text-foreground">
            Price on request
          </span>
        )}
      </p>
      <ul className="mt-8 flex-1 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-body">
            <Check
              aria-hidden
              className="mt-0.5 size-5 shrink-0 text-[var(--product-text)]"
            />
            {feature}
          </li>
        ))}
      </ul>
      <div className="mt-8 grid gap-3">
        {trial && (
          <a
            href={trialHref(product)}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex h-12 items-center justify-center rounded-full font-medium transition-all hover:brightness-110",
              plan.highlighted
                ? "bg-[var(--product-deep)] text-white"
                : "border border-[var(--product-line)] text-[var(--product-text)] hover:bg-[var(--product-soft)]",
            )}
          >
            Start free trial
          </a>
        )}
        <a
          href={buyHref(product, option)}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "inline-flex h-12 items-center justify-center gap-2 rounded-full font-medium transition-all",
            trial
              ? "text-muted hover:text-foreground"
              : "bg-[var(--product-deep)] text-white hover:brightness-110",
          )}
        >
          <MessageCircle aria-hidden className="size-4" />{" "}
          {price ? `Buy ${plan.name}` : "Ask for a quote"}
        </a>
      </div>
    </div>
  );
}

function Handover({ product }: { product: WebsiteProduct }) {
  const { handover } = product;
  const price = formatPrice(handover.price, product.currency);
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-[var(--product-line)] bg-surface shadow-[var(--theme-card-shadow)] lg:grid-cols-[0.9fr_1.1fr] dark:bg-surface/60">
      <div
        className="relative isolate overflow-hidden p-8 text-white sm:p-10"
        style={{
          background:
            "linear-gradient(140deg, var(--product-deep), var(--product))",
        }}
      >
        <div
          aria-hidden
          className="bg-grid absolute inset-0 -z-10 opacity-30 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]"
        />
        <Code2 aria-hidden className="size-10 opacity-90" />
        <h3 className="mt-6 text-2xl font-semibold text-white">
          Code handover
        </h3>
        <p className="mt-2 text-white/80">
          Own {product.name} outright. We install it on your server and hand
          over the source code.
        </p>
        <p className="mt-8 text-sm text-white/75">
          {price ? handover.priceLabel : ""}
        </p>
        <p className="font-display text-4xl font-semibold tracking-tight">
          {price ?? "Price on request"}
        </p>
        <a
          href={buyHref(product, "code handover (one-time purchase)")}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 font-medium text-ink-900 transition-transform hover:-translate-y-0.5"
        >
          <MessageCircle aria-hidden className="size-4" />{" "}
          {price ? "Buy with code handover" : "Ask for a quote"}
        </a>
      </div>
      <div className="p-8 sm:p-10">
        <p className="text-xs font-semibold tracking-[0.18em] text-subtle uppercase">
          What you get
        </p>
        <ul className="mt-6 space-y-4">
          {handover.includes.map((item) => (
            <li key={item} className="flex gap-3 text-body">
              <Check
                aria-hidden
                className="mt-0.5 size-5 shrink-0 text-[var(--product-text)]"
              />
              {item}
            </li>
          ))}
        </ul>
        {handover.supportNote && (
          <p className="mt-8 rounded-2xl bg-tint p-4 text-sm text-muted">
            {handover.supportNote}
          </p>
        )}
      </div>
    </div>
  );
}
