import { 
  Type, 
  Megaphone, 
  Layout, 
  SplitSquareHorizontal, 
  Grid, 
  RotateCw, 
  Star, 
  HelpCircle, 
  Link2, 
  MessageSquare, 
  PanelBottom, 
  Columns 
} from "lucide-react";

export type BlockCategory = "Header" | "Hero" | "Commerce" | "Content" | "Footer";
export type BlockTier = "free" | "pro";

export type BlockType = 
  // Headers
  | "SIMPLE_NAVBAR" 
  | "ANNOUNCEMENT_NAVBAR"
  // Heroes
  | "CENTERED_HERO" 
  | "SPLIT_HERO"
  // Legacy Hero for backward compatibility
  | "HERO"
  // Commerce
  | "PRODUCT_GRID" 
  | "INFINITE_MARQUEE" 
  | "FEATURED_SPOTLIGHT"
  // Legacy Commerce
  | "FEATURED_PRODUCTS"
  // Content
  | "FAQ_ACCORDION" 
  | "LINK_TREE" 
  | "TESTIMONIALS"
  // Legacy Content
  | "TEXT_BANNER"
  // Footers
  | "SIMPLE_FOOTER" 
  | "MULTI_COLUMN_FOOTER"
  // AI Placeholder
  | "AI_PREMIUM";

export interface StoreBlock {
  id: string;
  type: BlockType;
  data: any;
}

export interface BlockDefinition {
  type: BlockType;
  label: string;
  category: BlockCategory;
  tier: BlockTier;
  icon: any; // Lucide icon
  defaultData: any;
}

export const BLOCK_LIBRARY: BlockDefinition[] = [
  {
    type: "SIMPLE_NAVBAR",
    label: "Simple Navbar",
    category: "Header",
    tier: "free",
    icon: Type,
    defaultData: { showLogo: true, showLinks: true }
  },
  {
    type: "ANNOUNCEMENT_NAVBAR",
    label: "Announcement Navbar",
    category: "Header",
    tier: "pro",
    icon: Megaphone,
    defaultData: { message: "Free shipping on orders over $50!", bgColor: "#000000", textColor: "#ffffff" }
  },

  {
    type: "CENTERED_HERO",
    label: "Centered Hero",
    category: "Hero",
    tier: "free",
    icon: Layout,
    defaultData: { headline: "Welcome to our store", subtext: "Discover our amazing collection.", buttonText: "Shop Now" }
  },
  {
    type: "SPLIT_HERO",
    label: "Split Screen Hero",
    category: "Hero",
    tier: "free",
    icon: SplitSquareHorizontal,
    defaultData: { headline: "Premium Products", subtext: "Quality guaranteed.", imageUrl: "", buttonText: "Explore" }
  },

  {
    type: "PRODUCT_GRID",
    label: "Product Grid",
    category: "Commerce",
    tier: "free",
    icon: Grid,
    defaultData: { title: "Our Collection", limit: 8, columns: 4 }
  },
  {
    type: "INFINITE_MARQUEE",
    label: "Infinite Marquee",
    category: "Commerce",
    tier: "pro",
    icon: RotateCw,
    defaultData: { speed: "normal", showPrices: true }
  },
  {
    type: "FEATURED_SPOTLIGHT",
    label: "Featured Spotlight",
    category: "Commerce",
    tier: "pro",
    icon: Star,
    defaultData: { title: "Deal of the Day", productId: null, discountOverride: null }
  },

  {
    type: "FAQ_ACCORDION",
    label: "FAQ Accordion",
    category: "Content",
    tier: "free",
    icon: HelpCircle,
    defaultData: {
      title: "Frequently Asked Questions",
      faqs: [
        { q: "What is your return policy?", a: "We accept returns within 30 days." },
        { q: "Do you ship internationally?", a: "Yes, we ship worldwide." }
      ]
    }
  },
  {
    type: "LINK_TREE",
    label: "Link Tree",
    category: "Content",
    tier: "free",
    icon: Link2,
    defaultData: {
      title: "Connect with us",
      align: "center",
      links: [
        { label: "Instagram", url: "https://instagram.com" },
        { label: "TikTok", url: "https://tiktok.com" }
      ]
    }
  },
  {
    type: "TESTIMONIALS",
    label: "Testimonials",
    category: "Content",
    tier: "pro",
    icon: MessageSquare,
    defaultData: {
      title: "What our customers say",
      reviews: [
        { name: "Alice", text: "Amazing quality, highly recommend!", rating: 5 },
        { name: "Bob", text: "Fast shipping and great support.", rating: 5 }
      ]
    }
  },

  {
    type: "SIMPLE_FOOTER",
    label: "Simple Footer",
    category: "Footer",
    tier: "free",
    icon: PanelBottom,
    defaultData: { text: "© 2026 Your Store. All rights reserved." }
  },
  {
    type: "MULTI_COLUMN_FOOTER",
    label: "Multi-Column Footer",
    category: "Footer",
    tier: "pro",
    icon: Columns,
    defaultData: {
      aboutText: "We sell the best products.",
      align: "left",
      columns: [
        { title: "Shop", links: [{ label: "All Products", url: "#" }] },
        { title: "Support", links: [{ label: "Contact Us", url: "#" }] }
      ]
    }
  }
];
