import React from "react";
import { StoreBlock } from "./types";
import {
  SimpleNavbar,
  AnnouncementNavbar,
  CenteredHero,
  SplitHero,
  ProductGridBlock,
  InfiniteMarquee,
  FeaturedSpotlight,
  FaqAccordion,
  LinkTree,
  Testimonials,
  SimpleFooter,
  MultiColumnFooter
} from "./BlockComponents";

interface BlockRendererProps {
  blocks: StoreBlock[];
  tenantContext: any;
  domain: string;
}

export function BlockRenderer({ blocks, tenantContext, domain }: BlockRendererProps) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="flex flex-col min-h-screen">
      {blocks.map((block, index) => {
        switch (block.type) {
          // Headers
          case "SIMPLE_NAVBAR":
            return <SimpleNavbar key={block.id || index} tenant={tenantContext} />;
          case "ANNOUNCEMENT_NAVBAR":
            return <AnnouncementNavbar key={block.id || index} data={block.data} tenant={tenantContext} />;

          // Heroes
          case "CENTERED_HERO":
          case "HERO": // Legacy
            return <CenteredHero key={block.id || index} data={block.data} tenant={tenantContext} />;
          case "SPLIT_HERO":
            return <SplitHero key={block.id || index} data={block.data} tenant={tenantContext} />;

          // Commerce
          case "PRODUCT_GRID":
          case "FEATURED_PRODUCTS": // Legacy
            return <ProductGridBlock key={block.id || index} data={block.data} tenant={tenantContext} domain={domain} />;
          case "INFINITE_MARQUEE":
            return <InfiniteMarquee key={block.id || index} data={block.data} tenant={tenantContext} domain={domain} />;
          case "FEATURED_SPOTLIGHT":
            return <FeaturedSpotlight key={block.id || index} data={block.data} tenant={tenantContext} domain={domain} />;

          // Content
          case "FAQ_ACCORDION":
            return <FaqAccordion key={block.id || index} data={block.data} tenant={tenantContext} />;
          case "LINK_TREE":
            return <LinkTree key={block.id || index} data={block.data} tenant={tenantContext} />;
          case "TESTIMONIALS":
            return <Testimonials key={block.id || index} data={block.data} tenant={tenantContext} />;
          case "TEXT_BANNER": // Legacy
            return (
              <div key={block.id || index} className="w-full py-4 px-6 text-center shadow-inner" style={{ backgroundColor: block.data?.bgColor || tenantContext.themeColor, color: block.data?.textColor || "#fff" }}>
                <p className="text-sm font-medium tracking-wide">
                  {block.data?.text || "Announcement"}
                </p>
              </div>
            );

          // Footers
          case "SIMPLE_FOOTER":
            return <SimpleFooter key={block.id || index} data={block.data} tenant={tenantContext} />;
          case "MULTI_COLUMN_FOOTER":
            return <MultiColumnFooter key={block.id || index} data={block.data} tenant={tenantContext} />;

          // AI Placeholder
          case "AI_PREMIUM":
            return (
              <div key={block.id || index} className="py-20 text-center border-2 border-dashed border-amber-300 bg-amber-50 rounded-xl m-4">
                <span className="text-amber-600 font-bold">AI Premium Layout Placeholder</span>
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
