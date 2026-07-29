import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { CheckoutButton } from "@/components/CheckoutButton";
import { BlockRenderer } from "@/components/blocks/BlockRenderer";
import { ThemeToggle } from "@/components/ThemeToggle";
import { hasFeature } from "@/lib/permissions";


interface PageProps {
  params: Promise<{ domain: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { domain } = await params;
  const tenant = await prisma.tenant.findUnique({
    where: { domain },
    select: { businessName: true },
  });

  return {
    title: tenant?.businessName ?? "Storefront",
    description: `Welcome to ${tenant?.businessName ?? "our store"}.`,
  };
}


type ProductItem = {
  id:            string;
  name:          string;
  price:         string | number | { toString(): string };
  discountPrice?: string | number | { toString(): string } | null;
  description:   string | null;
  imageUrl:      string | null;
};

function ProductCard({
  product,
  color,
  domain,
  isTech,
}: {
  product: ProductItem;
  color:   string;
  domain:  string;
  isTech:  boolean; // Kept for layout style toggling, but colors are now dark-mode responsive
}) {
  const price         = Number(product.price);
  const discountPrice = product.discountPrice ? Number(product.discountPrice) : null;

  return (
    <article className="group flex flex-col rounded-2xl border overflow-hidden transition-all duration-300 hover:-translate-y-0.5 bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 shadow-sm dark:shadow-xl hover:shadow-lg dark:hover:shadow-[0_0_30px_rgba(99,102,241,0.15)]">
      {/* Image */}
      <div className="relative overflow-hidden aspect-[4/3] bg-gray-50 dark:bg-gray-800">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center relative overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${color}20 0%, ${color}05 100%)` }}
          >
            {/* Subtle icon replacement */}
            <svg className="w-12 h-12 opacity-20" style={{ color }} fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 6h-2c0-2.76-2.24-5-5-5S7 3.24 7 6H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm-7-3c1.66 0 3 1.34 3 3H9c0-1.66 1.34-3 3-3zm7 17H5V8h14v12zm-7-8c-1.66 0-3-1.34-3-3H7c0 2.76 2.24 5 5 5s5-2.24 5-5h-2c0 1.66-1.34 3-3 3z" />
            </svg>
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent" />
          </div>
        )}

        {/* Discount ribbon */}
        {discountPrice && discountPrice < price && (
          <span
            className="absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-xs font-bold text-white shadow-lg"
            style={{ background: color }}
          >
            SALE
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4 gap-3">
        <div className="flex-1">
          <h3 className="font-semibold text-sm leading-snug line-clamp-2 text-gray-900 dark:text-white">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-xs mt-1 line-clamp-2 leading-relaxed text-gray-500 dark:text-gray-400">
              {product.description}
            </p>
          )}
        </div>

        {/* Price row */}
        <div className="flex items-end justify-between gap-2">
          <div>
            <p className="text-base font-extrabold tabular-nums text-gray-900 dark:text-white">
              ₦{price.toLocaleString()}
            </p>
            {discountPrice && discountPrice < price && (
              <p className="text-xs line-through tabular-nums text-gray-400 dark:text-gray-500">
                ₦{discountPrice.toLocaleString()}
              </p>
            )}
          </div>

          {/* Buy Now — wired to Paystack */}
          <CheckoutButton
            productId={product.id}
            productName={product.name}
            domain={domain}
            color={color}
          />
        </div>
      </div>
    </article>
  );
}


function ProductGrid({
  tenant,
  domain,
  customTitle,
}: {
  tenant: TenantData & { themeColor: string };
  domain: string;
  customTitle?: string;
}) {
  const color = tenant.themeColor ?? "#6366f1";
  const isTech = tenant.businessType === "Tech";

  if (tenant.products.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-16 text-center">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          No products listed yet — check back soon!
        </p>
      </div>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-6 py-20 relative z-10">
      <div className="flex items-end justify-between mb-12 border-b border-gray-200 dark:border-white/10 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            {customTitle || "Our Collection"}
          </h2>
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Discover our latest arrivals and premium selection.
          </p>
        </div>
        <span
          className="text-sm font-bold rounded-full px-4 py-1.5 shadow-sm border"
          style={{ color: color, background: `${color}10`, borderColor: `${color}30` }}
        >
          {tenant.products.length} item{tenant.products.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {tenant.products.map((product) => (
          <ProductCard key={product.id} product={product} color={color} domain={domain} isTech={isTech} />
        ))}
      </div>
    </section>
  );
}


type TenantData = Awaited<ReturnType<typeof getTenantData>>;

async function getTenantData(domain: string) {
  return prisma.tenant.findUnique({
    where: { domain },
    select: {
      id: true,
      businessName: true,
      businessType: true,
      themeColor: true,
      customHeroHtml: true,
      heroHeadline: true,
      heroSubtext: true,
      ctaText: true,
      whatsappNumber: true,
      logoUrl: true,
      bgImageUrl: true,
      status: true,
      plan: true,
      storeConfig: true,
      products: {
        where: { isAvailable: true, isHidden: false },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          price: true,
          discountPrice: true,
          description: true,
          imageUrl: true,
        },
      },
      notices: {
        where: { isPublished: true },
        orderBy: { createdAt: "desc" },
        select: { id: true, title: true, content: true, createdAt: true },
      },
    },
  });
}


export default async function StorefrontPage({ params }: PageProps) {
  const { domain } = await params;
  const tenant = await getTenantData(domain);

  if (!tenant || tenant.status === "suspended") {
    notFound();
  }

  const color = tenant.themeColor ?? "#6366f1";
  const type = tenant.businessType || "General";
  
  const isFashion = type === "Fashion";
  const isTech = type === "Tech";
  
  const ctaText = tenant.ctaText || (type === "Food" ? "Order Now" : type === "Service" ? "Book a Service" : "Browse Collection");

  const configStr = tenant.storeConfig;
  const config = configStr ? (typeof configStr === "string" ? JSON.parse(configStr) : configStr) : [];
  const blocks = Array.isArray(config) ? config : [];
  const renderBlocks = blocks.length > 0;

  return (
    <main
      className="bg-white dark:bg-[#0a0f1e] min-h-screen flex flex-col text-gray-900 dark:text-white transition-colors duration-200 selection:bg-indigo-500/30 relative"
      style={{ "--tenant-color": color } as React.CSSProperties}
    >
      {/* Background Image Container */}
      {tenant.bgImageUrl && (
        <div 
          className="fixed inset-0 pointer-events-none z-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${tenant.bgImageUrl})` }}
        >
          <div className="absolute inset-0 bg-white/70 dark:bg-[#0a0f1e]/80 backdrop-blur-md" />
        </div>
      )}

      <header className="sticky top-0 z-40 px-6 py-3 flex items-center gap-3 backdrop-blur-xl border-b bg-white/80 dark:bg-black/60 border-gray-100 dark:border-white/5 shadow-sm">
        {tenant.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={tenant.logoUrl}
            alt={`${tenant.businessName} logo`}
            className="h-9 w-9 rounded-xl object-contain flex-shrink-0 p-0.5 bg-white dark:bg-black border border-black/5 dark:border-white/10"
          />
        ) : (
          <div
            className="h-8 w-8 rounded-full flex-shrink-0 shadow-sm"
            style={{ background: color }}
            aria-hidden="true"
          />
        )}
        <span className={`text-base font-bold truncate text-gray-900 dark:text-white ${isFashion ? "font-serif tracking-wide" : ""}`}>
          {tenant.businessName}
        </span>
        <div className="ml-auto flex items-center gap-4">
          <span className="text-xs font-medium hidden sm:block text-gray-400 dark:text-gray-500 font-mono">
            {domain}.kings-web.com
          </span>
          <ThemeToggle />
        </div>
      </header>

      {tenant.customHeroHtml ? (
        <div dangerouslySetInnerHTML={{ __html: tenant.customHeroHtml }} />
      ) : renderBlocks ? (
        <BlockRenderer blocks={blocks} tenantContext={{ ...tenant, themeColor: color }} domain={domain} />
      ) : (
        <>
          <section
            className={`relative isolate overflow-hidden ${
              isFashion ? "min-h-[70vh] flex items-center justify-center" : 
              isTech ? "min-h-[70vh] flex items-center justify-center border-b border-white/5" : ""
            }`}
            aria-label={`Welcome to ${tenant.businessName}`}
          >
            {/* Dynamic Background */}
            {isFashion ? (
              <>
                <div className="absolute inset-0 -z-10 bg-[#faf9f6]" aria-hidden="true" />
                {/* Elegant blurred accents */}
                <div className="absolute inset-0 -z-10 opacity-30 mix-blend-multiply" style={{ background: `radial-gradient(circle at 20% 30%, ${color}40 0%, transparent 50%), radial-gradient(circle at 80% 70%, ${color}30 0%, transparent 50%)` }} />
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/clean-textile.png')] opacity-20 -z-10 mix-blend-overlay" />
              </>
            ) : isTech ? (
              <>
                <div className="absolute inset-0 -z-10 bg-black" aria-hidden="true" />
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] -z-10 opacity-30" />
                <div className="absolute top-0 right-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-[128px] -z-10 pointer-events-none" style={{ backgroundColor: color }} />
              </>
            ) : (
              <>
                <div
                  className="absolute inset-0 -z-10"
                  style={{
                    background: `radial-gradient(ellipse 90% 70% at 50% -5%, ${color}28 0%, transparent 70%), linear-gradient(160deg, ${color}12 0%, #ffffff 60%)`,
                  }}
                  aria-hidden="true"
                />
                <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full opacity-20 blur-3xl -z-10" style={{ background: color }} />
                <div className="pointer-events-none absolute bottom-0 -left-20 h-64 w-64 rounded-full opacity-10 blur-2xl -z-10" style={{ background: color }} />
              </>
            )}

            <div className={`max-w-5xl mx-auto px-6 py-20 sm:py-28 text-center relative z-10 ${
              isFashion ? "bg-white/40 backdrop-blur-sm border border-white/40 shadow-xl rounded-3xl mx-6 sm:mx-auto p-12" : ""
            }`}>
              
              {/* Business type badge */}
              <span
                className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset mb-6 bg-gray-50/80 dark:bg-white/5 backdrop-blur-md"
                style={{
                  color,
                  "--tw-ring-color": `${color}40`,
                } as React.CSSProperties}
              >
                {type} {isTech ? "🚀" : isFashion ? "✨" : ""}
              </span>

              {/* Main heading */}
              <h1 className={`${
                isFashion ? "text-5xl sm:text-6xl lg:text-7xl font-serif italic text-gray-900 dark:text-white tracking-tight" :
                isTech ? "text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-gray-900 to-gray-500 dark:from-white dark:to-gray-500 drop-shadow-sm" :
                "text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 dark:text-white leading-tight"
              }`}>
                {tenant.heroHeadline ? (
                  <span>{tenant.heroHeadline}</span>
                ) : isFashion ? (
                  <>The <span style={{ color }}>{tenant.businessName}</span> Collection</>
                ) : isTech ? (
                  <>{tenant.businessName}</>
                ) : (
                  <>Welcome to <span style={{ color }}>{tenant.businessName}</span></>
                )}
              </h1>

              <p className={`mt-6 text-lg sm:text-xl max-w-xl mx-auto leading-relaxed ${
                isFashion ? "text-gray-600 dark:text-gray-300 font-light" : 
                isTech ? "text-gray-700 dark:text-gray-400 font-medium" : 
                "text-gray-600 dark:text-gray-400"
              }`}>
                {tenant.heroSubtext ? (
                  tenant.heroSubtext
                ) : tenant.products.length > 0 ? (
                  `Explore ${tenant.products.length} item${tenant.products.length === 1 ? "" : "s"} — ${isFashion ? "curated with elegance" : isTech ? "engineered for tomorrow" : "handpicked just for you"}.`
                ) : (
                  "We're setting things up. Check back shortly!"
                )}
              </p>

              {/* CTA button */}
              {tenant.products.length > 0 && (
                <div className="mt-10">
                  <a
                    href="#catalogue"
                    className={`inline-flex items-center gap-2 px-8 py-4 text-sm font-semibold transition-all duration-300 ${
                      isFashion ? "rounded-none bg-gray-900 text-white hover:bg-gray-800 tracking-widest uppercase border border-gray-900" :
                      isTech ? "rounded-full bg-white text-black hover:scale-105 shadow-[0_0_40px_rgba(255,255,255,0.3)]" :
                      "rounded-2xl text-white shadow-lg hover:scale-[1.03] active:scale-[0.98]"
                    }`}
                    style={!isFashion && !isTech ? {
                      background: `linear-gradient(135deg, ${color} 0%, ${color}cc 100%)`,
                      boxShadow: `0 8px 32px ${color}40`,
                    } : {}}
                  >
                    {ctaText}
                  </a>
                </div>
              )}
            </div>
          </section>

          <div id="catalogue" className="bg-transparent relative z-10">
            <ProductGrid tenant={{ ...tenant, themeColor: color }} domain={domain} />
          </div>
        </>
      )}

      {/* King's Web Watermark */}
      {!hasFeature(tenant.plan, "remove_watermark") && (
        <footer className="py-8 mt-auto text-center border-t border-gray-100 dark:border-white/5 bg-white/50 dark:bg-[#0a0f1e]/50 backdrop-blur-md relative z-10">
          <p className="text-xs text-gray-400 font-medium">
            Powered by <a href="https://kingsweb.com" target="_blank" rel="noopener noreferrer" className="font-bold text-gray-500 hover:text-indigo-500 transition-colors">King's Web</a>
          </p>
        </footer>
      )}
    </main>
  );
}
