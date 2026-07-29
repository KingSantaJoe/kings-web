export const TIER_LIMITS = {
  hustle:  { maxProducts: 10,   features: ["basic_blocks", "subdomain"] },
  startup: { maxProducts: 100,  features: ["basic_blocks", "pro_blocks", "custom_domain", "remove_watermark"] },
  premium: { maxProducts: 9999, features: ["basic_blocks", "pro_blocks", "custom_domain", "remove_watermark", "ai_builder", "json_mode"] },
  empire:  { maxProducts: 9999, features: ["basic_blocks", "pro_blocks", "custom_domain", "remove_watermark", "ai_builder", "json_mode", "multi_store", "custom_code"] }
};

export const hasFeature = (tier: string, feature: string) => {
  return TIER_LIMITS[tier as keyof typeof TIER_LIMITS]?.features.includes(feature) ?? false;
};
