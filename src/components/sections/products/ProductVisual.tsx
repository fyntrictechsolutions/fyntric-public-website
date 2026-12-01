import type { WebsiteProduct } from "@/content/products";
import { ProductIcon } from "./productIcons";

const BARS = [42, 64, 50, 78, 58, 90, 72];

/**
 * Decorative app-window mock-up in the product's colours, built from its features,
 * so it fits every product without screenshots. Purely visual (aria-hidden).
 */
export function ProductVisual({ product }: { product: WebsiteProduct }) {
  const features = product.features.slice(0, 5);
  const lead = product.features[0];
  const second = product.features[1];

  return (
    <div aria-hidden className="relative mx-auto w-full max-w-xl select-none">
      <div className="absolute -inset-10 -z-10 rounded-full bg-[var(--product-glow)] blur-[90px]" />

      <div className="overflow-hidden rounded-3xl border border-[var(--product-line)] bg-surface shadow-2xl shadow-ink-900/20">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <span className="size-2.5 rounded-full bg-red-400/80" />
          <span className="size-2.5 rounded-full bg-amber-400/80" />
          <span className="size-2.5 rounded-full bg-emerald-400/80" />
          <span className="ml-3 text-xs font-medium text-muted">
            {product.name} · Dashboard
          </span>
        </div>

        <div className="flex">
          <div className="flex flex-col gap-2 border-r border-line p-3">
            {features.map((feature, index) => {
              return (
                <span
                  key={feature.title}
                  className="grid size-9 place-items-center rounded-xl"
                  style={
                    index === 0
                      ? { background: "var(--product-deep)", color: "white" }
                      : undefined
                  }
                >
                  <ProductIcon
                    name={feature.icon}
                    className={index === 0 ? "size-4" : "size-4 text-subtle"}
                  />
                </span>
              );
            })}
          </div>

          <div className="flex-1 space-y-4 p-4 sm:p-5">
            <div className="grid grid-cols-3 gap-3">
              {product.highlights.slice(0, 3).map((highlight, index) => (
                <div
                  key={highlight}
                  className="rounded-2xl border border-line bg-tint p-3"
                >
                  <div
                    className="h-1.5 w-8 rounded-full"
                    style={{
                      background:
                        index === 0 ? "var(--product)" : "var(--product-line)",
                    }}
                  />
                  <p className="mt-3 line-clamp-2 text-[11px] leading-snug font-medium text-body">
                    {highlight}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-line p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted">
                  This week
                </span>
                <span className="rounded-full bg-[var(--product-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--product-text)]">
                  +24%
                </span>
              </div>
              <div className="mt-4 flex h-28 items-end gap-2">
                {BARS.map((height, index) => (
                  <div key={index} className="flex h-full flex-1 items-end">
                    <div
                      className="w-full origin-bottom animate-grow-y rounded-t-lg"
                      style={{
                        height: `${height}%`,
                        animationDelay: `${index * 0.15}s`,
                        background:
                          index === 5
                            ? "var(--product)"
                            : "color-mix(in srgb, var(--product) 35%, transparent)",
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              {[0.9, 0.7, 0.8].map((width, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5"
                >
                  <span className="size-6 rounded-lg bg-[var(--product-soft)]" />
                  <span
                    className="h-2 rounded-full bg-tint-strong"
                    style={{ width: `${width * 60}%` }}
                  />
                  <span
                    className="ml-auto h-2 w-10 rounded-full"
                    style={{ background: "var(--product-line)" }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {lead && (
        <div className="absolute -bottom-6 -left-4 flex animate-bob items-center gap-3 rounded-2xl border border-line bg-surface p-3 pr-5 shadow-xl sm:-left-10">
          <span
            className="grid size-10 place-items-center rounded-xl text-white"
            style={{ background: "var(--product-deep)" }}
          >
            <ProductIcon name={lead.icon} className="size-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-foreground">
              {lead.title}
            </span>
            <span className="block text-xs text-muted">Live, right now</span>
          </span>
        </div>
      )}
      {second && (
        <div
          className="absolute -top-5 -right-3 hidden animate-bob items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2 shadow-xl sm:flex"
          style={{ animationDelay: "1.2s" }}
        >
          <ProductIcon
            name={second.icon}
            className="size-4 text-[var(--product-text)]"
          />
          <span className="text-xs font-medium text-foreground">
            {second.title}
          </span>
        </div>
      )}
    </div>
  );
}
