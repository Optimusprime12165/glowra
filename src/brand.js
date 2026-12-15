// Brand name comes from .env (VITE_BRAND_NAME). Change it there and restart `npm run dev`.
export const BRAND = import.meta.env.VITE_BRAND_NAME || "Glowra";
export const BRAND_UP = BRAND.toUpperCase();
