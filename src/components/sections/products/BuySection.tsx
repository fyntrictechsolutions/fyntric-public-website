"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { Section } from "@/components/ui/Section";
import type { WebsiteProduct } from "@/content/products";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/products";
import { hasTrial } from "@/lib/productLinks";
import { buildWhatsAppUrl, formatEnquiryMessage } from "@/lib/whatsapp";

const inputClassName =
  "w-full rounded-xl border border-line bg-tint px-4 py-3.5 text-foreground placeholder:text-subtle transition-colors focus:border-[var(--product)] focus:bg-tint-strong focus:outline-none";

/** The options a visitor can pick: free trial, each SaaS plan, code handover. */
function buyOptions(product: WebsiteProduct): string[] {
  const options: string[] = [];
  if (hasTrial(product))
    options.push(`${product.saas.trialDays}-day free trial`);
  if (product.saas.enabled) {
    for (const plan of product.saas.plans) {
      const price = formatPrice(
        plan.yearlyPrice ?? plan.monthlyPrice,
        product.currency,
      );
      options.push(
        `SaaS – ${plan.name}${price ? ` (${price}${plan.yearlyPrice != null ? "/year" : "/month"})` : ""}`,
      );
    }
  }
  if (product.handover.enabled) {
    const price = formatPrice(product.handover.price, product.currency);
    options.push(`Code handover${price ? ` (${price})` : ""}`);
  }
  return options;
}

/** "Buy" form. Like the contact form, it has no backend: it opens WhatsApp with the order ready to send. */
export function BuySection({ product }: { product: WebsiteProduct }) {
  const [isSent, setIsSent] = useState(false);
  const options = buyOptions(product);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "");
    const message = formatEnquiryMessage(
      `${product.name} – Order request from website`,
      [
        ["Product", product.name],
        ["Option", value("option")],
        ["Name", value("name")],
        ["Company", value("company")],
        ["Phone / WhatsApp", value("phone")],
        ["Email", value("email")],
        ["Team size / users", value("users")],
        ["Message", value("message")],
      ],
    );
    window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");
    setIsSent(true);
  }

  return (
    <Section id="buy" className="scroll-mt-20">
      <Container>
        <Reveal>
          <div className="grid overflow-hidden rounded-[2.5rem] border border-line bg-surface shadow-[var(--theme-card-shadow)] lg:grid-cols-[0.85fr_1.15fr] dark:bg-surface/60">
            <div
              data-theme="dark"
              className="noise relative isolate overflow-hidden p-8 sm:p-12"
              style={{
                background:
                  "linear-gradient(155deg, #070a2b 10%, var(--product-deep) 75%, var(--product))",
              }}
            >
              <div
                aria-hidden
                className="absolute -right-24 -bottom-24 -z-10 size-80 animate-spin-slow rounded-full border border-white/15"
              />
              <div
                aria-hidden
                className="absolute -right-10 -bottom-10 -z-10 size-52 animate-spin-reverse rounded-full border border-dashed border-white/20"
              />
              <p className="text-xs font-semibold tracking-[0.18em] text-white/70 uppercase">
                Buy {product.name}
              </p>
              <h2 className="mt-5 text-3xl leading-tight font-semibold tracking-tight text-white sm:text-4xl">
                Ready to get started?
              </h2>
              <p className="mt-5 leading-relaxed text-white/80">
                Tell us which option suits you and how many people will use it.
                We&apos;ll set up your trial or send the order details on
                WhatsApp.
              </p>
              <ul className="mt-8 space-y-3 text-white/85">
                {hasTrial(product) && (
                  <li>• {product.saas.trialDays} days free on any SaaS plan</li>
                )}
                {product.saas.enabled && (
                  <li>• Hosted, backed up and updated by us</li>
                )}
                {product.handover.enabled && (
                  <li>• Or own it with full code handover</li>
                )}
              </ul>
            </div>

            <div className="p-8 sm:p-12">
              <AnimatePresence mode="wait">
                {isSent ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    role="status"
                    className="flex min-h-[24rem] flex-col items-center justify-center text-center"
                  >
                    <CheckCircle2
                      aria-hidden
                      className="size-14 text-[var(--product-text)]"
                    />
                    <h3 className="mt-6 text-2xl font-semibold">
                      Your request is ready in WhatsApp
                    </h3>
                    <p className="mt-3 max-w-md text-muted">
                      Press send in WhatsApp to reach our team. If it
                      didn&apos;t open, allow pop-ups and try again.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsSent(false)}
                      className="mt-8 font-medium text-[var(--product-text)] hover:underline"
                    >
                      Send another request
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="grid gap-5 sm:grid-cols-2"
                  >
                    <label className="flex flex-col gap-2 sm:col-span-2">
                      <span className="text-sm font-medium text-body">
                        I&apos;d like
                      </span>
                      <select
                        name="option"
                        required
                        defaultValue={options[0]}
                        className={cn(
                          inputClassName,
                          "appearance-none bg-surface",
                        )}
                      >
                        {options.map((option) => (
                          <option key={option}>{option}</option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-2">
                      <span className="text-sm font-medium text-body">
                        Name *
                      </span>
                      <input
                        name="name"
                        required
                        autoComplete="name"
                        className={inputClassName}
                        placeholder="Your full name"
                      />
                    </label>
                    <label className="flex flex-col gap-2">
                      <span className="text-sm font-medium text-body">
                        Company
                      </span>
                      <input
                        name="company"
                        autoComplete="organization"
                        className={inputClassName}
                        placeholder="Company name"
                      />
                    </label>
                    <label className="flex flex-col gap-2">
                      <span className="text-sm font-medium text-body">
                        Phone / WhatsApp *
                      </span>
                      <input
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        className={inputClassName}
                        placeholder="+91 98765 43210"
                      />
                    </label>
                    <label className="flex flex-col gap-2">
                      <span className="text-sm font-medium text-body">
                        Email
                      </span>
                      <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        className={inputClassName}
                        placeholder="you@company.com"
                      />
                    </label>
                    <label className="flex flex-col gap-2 sm:col-span-2">
                      <span className="text-sm font-medium text-body">
                        How many users?
                      </span>
                      <input
                        name="users"
                        className={inputClassName}
                        placeholder="e.g. 15 sales people, 2 managers"
                      />
                    </label>
                    <label className="flex flex-col gap-2 sm:col-span-2">
                      <span className="text-sm font-medium text-body">
                        Anything else?
                      </span>
                      <textarea
                        name="message"
                        rows={3}
                        className={cn(inputClassName, "resize-y")}
                        placeholder="Branches, integrations, timelines…"
                      />
                    </label>
                    <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-sm text-subtle">
                        Opens WhatsApp with your request ready to send.
                      </p>
                      <button
                        type="submit"
                        className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-[var(--product-deep)] px-7 font-medium text-white shadow-[0_12px_40px_-12px_var(--product)] transition-all hover:-translate-y-0.5 hover:brightness-110"
                      >
                        <Send aria-hidden className="size-4" /> Send request
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </Container>
    </Section>
  );
}
