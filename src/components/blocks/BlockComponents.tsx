import React from "react";
import { CheckoutButton } from "@/components/CheckoutButton";
import { StoreBlock } from "./types";
import { MapPin, Phone, Mail, ChevronDown, Star } from "lucide-react";
import { FaFacebook, FaInstagram, FaTiktok, FaWhatsapp, FaXTwitter, FaLink } from "react-icons/fa6";

export function getSocialIcon(url: string) {
  const lower = url.toLowerCase();
  if (lower.includes("wa.me") || lower.includes("whatsapp.com")) return FaWhatsapp;
  if (lower.includes("tiktok.com")) return FaTiktok;
  if (lower.includes("instagram.com") || lower.includes("instagram")) return FaInstagram;
  if (lower.includes("facebook.com") || lower.includes("facebook")) return FaFacebook;
  if (lower.includes("twitter.com") || lower.includes("x.com")) return FaXTwitter;
  return FaLink;
}

export function SimpleNavbar({ tenant }: { tenant: any }) {
  return (
    <nav className="w-full py-4 px-6 flex items-center justify-between border-b" style={{ borderColor: `${tenant.themeColor}20` }}>
      <div className="flex items-center gap-2">
        {tenant.logoUrl ? (
          <img src={tenant.logoUrl} alt="Logo" className="h-8 w-8 object-contain" />
        ) : (
          <div className="h-8 w-8 rounded-full" style={{ background: tenant.themeColor }} />
        )}
        <span className="font-bold text-lg">{tenant.businessName}</span>
      </div>
      <div className="hidden sm:flex items-center gap-6 text-sm font-medium opacity-80">
        <a href="#catalogue" className="hover:opacity-100">Shop</a>
        <a href="#" className="hover:opacity-100">About</a>
        <a href="#" className="hover:opacity-100">Contact</a>
      </div>
    </nav>
  );
}

export function AnnouncementNavbar({ data, tenant }: { data: any, tenant: any }) {
  return (
    <div 
      className="w-full py-2 px-4 text-center text-sm font-medium tracking-wide"
      style={{ backgroundColor: data.bgColor || tenant.themeColor, color: data.textColor || "#fff" }}
    >
      {data.message || "Announcement!"}
    </div>
  );
}

export function CenteredHero({ data, tenant }: { data: any, tenant: any }) {
  const color = tenant.themeColor || "#6366f1";
  return (
    <section className="relative isolate overflow-hidden min-h-[60vh] flex flex-col items-center justify-center text-center px-6 py-20">
      <div className="absolute inset-0 -z-10 opacity-10" style={{ background: `radial-gradient(circle at center, ${color} 0%, transparent 70%)` }} />
      <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight mb-6">{data.headline === "Welcome to our store" ? `Welcome to ${tenant.businessName || "our store"}` : (data.headline || tenant.businessName)}</h1>
      <p className="text-xl max-w-2xl mx-auto opacity-70 mb-10">{data.subtext}</p>
      <a 
        href="#catalogue" 
        className="px-8 py-4 rounded-full text-white font-bold shadow-lg hover:scale-105 transition-transform"
        style={{ backgroundColor: color }}
      >
        {data.buttonText || "Shop Now"}
      </a>
    </section>
  );
}

export function SplitHero({ data, tenant }: { data: any, tenant: any }) {
  const color = tenant.themeColor || "#6366f1";
  return (
    <section className="flex flex-col md:flex-row min-h-[70vh]">
      <div className="flex-1 flex flex-col justify-center px-8 py-16 md:px-16 lg:px-24">
        <h1 className="text-4xl sm:text-6xl font-extrabold mb-6 leading-tight">{data.headline}</h1>
        <p className="text-lg opacity-70 mb-8 max-w-md">{data.subtext}</p>
        <a 
          href="#catalogue" 
          className="inline-flex justify-center px-8 py-4 rounded-xl text-white font-bold shadow-lg w-fit transition-transform hover:-translate-y-1"
          style={{ backgroundColor: color }}
        >
          {data.buttonText || "Explore"}
        </a>
      </div>
      <div className="flex-1 bg-gray-100 dark:bg-white/5 relative min-h-[300px]">
        {data.imageUrl ? (
          <img src={data.imageUrl} alt="Hero" className="absolute inset-0 w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: `${color}10` }}>
            <span className="opacity-30 font-mono">Image Placeholder</span>
          </div>
        )}
      </div>
    </section>
  );
}

function ProductCard({ product, color, domain }: any) {
  const price = Number(product.price);
  return (
    <div className="group flex flex-col rounded-2xl border border-gray-100 dark:border-white/10 overflow-hidden bg-white dark:bg-white/5 hover:shadow-xl transition-all">
      <div className="aspect-[4/3] bg-gray-50 dark:bg-black/20 relative overflow-hidden">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-20" style={{ backgroundColor: color }} />
        )}
      </div>
      <div className="p-4 flex flex-col flex-1 gap-3">
        <h3 className="font-semibold text-sm line-clamp-2">{product.name}</h3>
        <div className="mt-auto flex items-end justify-between gap-2">
          <p className="font-extrabold tabular-nums">₦{price.toLocaleString()}</p>
          <CheckoutButton productId={product.id} productName={product.name} domain={domain} color={color} />
        </div>
      </div>
    </div>
  );
}

export function ProductGridBlock({ data, tenant, domain }: { data: any, tenant: any, domain: string }) {
  const products = (tenant.products || []).slice(0, data.limit || 8);
  return (
    <section id="catalogue" className="max-w-7xl mx-auto px-6 py-20">
      <div className="mb-12 text-center">
        <h2 className="text-3xl font-extrabold tracking-tight">{data.title || "Our Collection"}</h2>
      </div>
      {products.length === 0 ? (
        <p className="text-center opacity-50">No products available.</p>
      ) : (
        <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-${data.columns || 4} gap-6`}>
          {products.map((p: any) => <ProductCard key={p.id} product={p} color={tenant.themeColor} domain={domain} />)}
        </div>
      )}
    </section>
  );
}

export function InfiniteMarquee({ data, tenant, domain }: { data: any, tenant: any, domain: string }) {
  const products = tenant.products || [];
  if (products.length === 0) return null;
  // Duplicate for marquee effect
  const marqueeItems = [...products, ...products, ...products];

  return (
    <section className="py-12 overflow-hidden border-y border-gray-100 dark:border-white/10" style={{ backgroundColor: `${tenant.themeColor}05` }}>
      <div className="flex animate-marquee whitespace-nowrap gap-8 w-max">
        {marqueeItems.map((p: any, i: number) => (
          <div key={`${p.id}-${i}`} className="inline-flex items-center gap-4 bg-white dark:bg-white/5 px-6 py-3 rounded-full border border-gray-100 dark:border-white/10 shadow-sm">
            {p.imageUrl && <img src={p.imageUrl} alt="" className="w-10 h-10 rounded-full object-cover" />}
            <span className="font-semibold">{p.name}</span>
            {data.showPrices && <span className="opacity-60 tabular-nums">₦{Number(p.price).toLocaleString()}</span>}
          </div>
        ))}
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-33.33%); } }
        .animate-marquee { animation: marquee ${data.speed === 'fast' ? '15s' : data.speed === 'slow' ? '40s' : '25s'} linear infinite; }
      `}} />
    </section>
  );
}

export function FeaturedSpotlight({ data, tenant, domain }: { data: any, tenant: any, domain: string }) {
  const products = tenant.products || [];
  const product = data.productId ? products.find((p:any) => p.id === data.productId) : products[0];
  if (!product) return null;

  return (
    <section className="py-24 px-6">
      <div className="max-w-6xl mx-auto rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row bg-white dark:bg-white/5 border border-gray-100 dark:border-white/10">
        <div className="md:w-1/2 aspect-square md:aspect-auto relative bg-gray-50 dark:bg-black/50">
          {product.imageUrl && <img src={product.imageUrl} alt={product.name} className="absolute inset-0 w-full h-full object-cover" />}
        </div>
        <div className="md:w-1/2 p-12 flex flex-col justify-center">
          <span className="text-sm font-bold tracking-widest uppercase mb-4" style={{ color: tenant.themeColor }}>{data.title || "Featured"}</span>
          <h2 className="text-4xl font-extrabold mb-4">{product.name}</h2>
          {product.description && <p className="opacity-70 mb-8">{product.description}</p>}
          <div className="flex items-center justify-between mt-auto pt-8 border-t border-gray-100 dark:border-white/10">
            <span className="text-3xl font-black tabular-nums">₦{Number(product.price).toLocaleString()}</span>
            <CheckoutButton productId={product.id} productName={product.name} domain={domain} color={tenant.themeColor} />
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqAccordion({ data, tenant }: { data: any, tenant: any }) {
  return (
    <section className="py-20 px-6 max-w-3xl mx-auto">
      <h2 className="text-3xl font-extrabold text-center mb-12">{data.title}</h2>
      <div className="space-y-4">
        {(data.faqs || []).map((faq: any, i: number) => (
          <details key={i} className="group bg-gray-50 dark:bg-white/5 rounded-2xl p-6 cursor-pointer border border-transparent hover:border-gray-200 dark:hover:border-white/10 transition-colors">
            <summary className="font-semibold text-lg flex items-center justify-between list-none">
              {faq.q}
              <ChevronDown className="w-5 h-5 opacity-50 group-open:rotate-180 transition-transform" />
            </summary>
            <p className="mt-4 opacity-70 leading-relaxed">{faq.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function LinkTree({ data, tenant }: { data: any, tenant: any }) {
  const align = data.align || "center";
  const textCls = align === "left" ? "text-left" : align === "right" ? "text-right ml-auto" : "text-center mx-auto";
  const justifyCls = align === "left" ? "justify-start" : align === "right" ? "justify-end" : "justify-center";

  return (
    <section className={`py-20 px-6 max-w-md ${textCls}`}>
      <h2 className="text-2xl font-bold mb-8">{data.title}</h2>
      <div className="space-y-4">
        {(data.links || []).map((link: any, i: number) => {
          const Icon = getSocialIcon(link.url);
          return (
            <a 
              key={i} 
              href={link.url} 
              target="_blank" 
              rel="noreferrer"
              className={`w-full flex items-center ${justifyCls} gap-2 py-4 px-6 rounded-xl border-2 font-medium hover:-translate-y-1 transition-transform bg-gray-100 hover:bg-gray-200 text-gray-900`}
              style={{ borderColor: tenant.themeColor }}
            >
              <Icon className="w-5 h-5" style={{ color: tenant.themeColor }} />
              <span className="text-gray-900">{link.label}</span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

export function Testimonials({ data, tenant }: { data: any, tenant: any }) {
  return (
    <section className="py-20 px-6 bg-gray-50 dark:bg-white/5">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-extrabold text-center mb-16">{data.title}</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {(data.reviews || []).map((review: any, i: number) => (
            <div key={i} className="bg-white dark:bg-[#0d1224] p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-white/5">
              <div className="flex gap-1 mb-4 text-amber-400">
                {Array.from({length: review.rating || 5}).map((_, j) => <Star key={j} className="w-5 h-5 fill-current" />)}
              </div>
              <p className="opacity-80 italic mb-6">"{review.text}"</p>
              <p className="font-semibold">{review.name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SimpleFooter({ data, tenant }: { data: any, tenant: any }) {
  return (
    <footer className="py-8 px-6 text-center border-t border-gray-100 dark:border-white/10 opacity-70 text-sm">
      {data.text}
    </footer>
  );
}

export function MultiColumnFooter({ data, tenant }: { data: any, tenant: any }) {
  const align = data.align || "left";
  const textCls = align === "center" ? "text-center" : align === "right" ? "text-right" : "text-left";
  const itemsCls = align === "center" ? "items-center" : align === "right" ? "items-end" : "items-start";
  const justifyCls = align === "center" ? "justify-center" : align === "right" ? "justify-end" : "justify-start";

  return (
    <footer className={`bg-gray-900 text-white pt-20 pb-10 px-6 ${textCls}`}>
      <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-12 mb-16">
        <div className={`md:col-span-2 flex flex-col ${itemsCls}`}>
          <div className={`flex items-center ${justifyCls} gap-2 mb-6`}>
             {tenant.logoUrl ? (
              <img src={tenant.logoUrl} alt="Logo" className="h-8 w-8 object-contain bg-white rounded-md p-0.5" />
            ) : (
              <div className="h-8 w-8 rounded-full" style={{ background: tenant.themeColor }} />
            )}
            <span className="font-bold text-xl">{tenant.businessName}</span>
          </div>
          <p className="opacity-70 max-w-sm">{data.aboutText}</p>
        </div>
        {(data.columns || []).map((col: any, i: number) => (
          <div key={i} className={`flex flex-col ${itemsCls}`}>
            <h4 className="font-bold mb-6">{col.title}</h4>
            <ul className="space-y-3 opacity-70">
              {(col.links || []).map((l: any, j: number) => {
                const Icon = getSocialIcon(l.url);
                return (
                  <li key={j}>
                    <a href={l.url} className={`flex items-center ${justifyCls} gap-2 hover:text-white transition-colors`}>
                      {(col.title.toLowerCase().includes('social') || l.url.includes('instagram') || l.url.includes('facebook') || l.url.includes('twitter') || l.url.includes('x.com') || l.url.includes('tiktok') || l.url.includes('whatsapp')) ? <Icon className="w-4 h-4" /> : null}
                      {l.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="max-w-6xl mx-auto border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between opacity-50 text-sm">
        <p>© {new Date().getFullYear()} {tenant.businessName}. All rights reserved.</p>
        <p>Powered by King's Web</p>
      </div>
    </footer>
  );
}
