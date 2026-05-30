export type Currency = "EGP" | "USD" | "SAR";

export const CURRENCY_RATES: Record<Currency, { symbol: string; rate: number }> = {
  EGP: { symbol: "EGP", rate: 1 },
  USD: { symbol: "$", rate: 1 / 50 },
  SAR: { symbol: "SAR", rate: 1 / 13 },
};

export const PRICING_PLANS = [
  {
    id: "launch",
    priceEGP: 18000,
    monthly: false,
    featured: false,
  },
  {
    id: "growth",
    priceEGP: 42000,
    monthly: false,
    featured: true,
  },
  {
    id: "authority",
    priceEGP: 85000,
    monthly: false,
    featured: false,
  },
  {
    id: "partner",
    priceEGP: 12000,
    monthly: true,
    featured: false,
  },
] as const;

export const SERVICES = [
  {
    slug: "marketing-media-buying",
    iconColor: "bg-yellow-100 text-yellow-600",
    icon: "megaphone",
  },
  {
    slug: "brand-identity",
    iconColor: "bg-green-100 text-green-600",
    icon: "palette",
  },
  {
    slug: "motion-graphics",
    iconColor: "bg-purple-100 text-purple-600",
    icon: "film",
  },
  {
    slug: "web-development",
    iconColor: "bg-red-100 text-red-600",
    icon: "code",
  },
  {
    slug: "content-strategy",
    iconColor: "bg-blue-100 text-blue-600",
    icon: "pen",
  },
] as const;

export const PROJECTS = [
  {
    slug: "nile-retail-rebrand",
    service: "brand-identity",
    industry: "retail",
    image: "https://images.unsplash.com/photo-1556761175-5973dc0f32e7?w=800&q=80",
  },
  {
    slug: "cairo-fintech-launch",
    service: "marketing-media-buying",
    industry: "fintech",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
  },
  {
    slug: "desert-hospitality-web",
    service: "web-development",
    industry: "hospitality",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
  },
  {
    slug: "gulf-energy-motion",
    service: "motion-graphics",
    industry: "energy",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
  },
  {
    slug: "wellness-brand-campaign",
    service: "marketing-media-buying",
    industry: "health",
    image: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80",
  },
  {
    slug: "tech-startup-identity",
    service: "brand-identity",
    industry: "technology",
    image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80",
  },
] as const;

export const ARTICLES = [
  {
    slug: "data-driven-marketing-2025",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    featured: true,
  },
  {
    slug: "brand-storytelling-mena",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80",
    featured: false,
  },
  {
    slug: "motion-design-trends",
    image: "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=800&q=80",
    featured: false,
  },
  {
    slug: "web-performance-seo",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80",
    featured: false,
  },
] as const;

export const TEAM = [
  { id: "1", image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80" },
  { id: "2", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80" },
  { id: "3", image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80" },
  { id: "4", image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80" },
] as const;

export function formatPrice(amountEGP: number, currency: Currency, monthly = false): string {
  const { symbol, rate } = CURRENCY_RATES[currency];
  const value = Math.round(amountEGP * rate);
  const formatted =
    currency === "USD"
      ? `${symbol}${value.toLocaleString()}`
      : `${value.toLocaleString()} ${symbol}`;
  return monthly ? `${formatted}/mo` : formatted;
}
