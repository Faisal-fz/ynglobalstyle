// ---------------------------------------------------------------------------
// Branding
// To change the logo later, either replace the file public/images/logo.svg
// (keep the same name) or set NEXT_PUBLIC_APP_LOGO to a new path/URL.
// ---------------------------------------------------------------------------
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "ynglobalstyle";
export const APP_DESCRIPTION =
  process.env.NEXT_PUBLIC_APP_DESCRIPTION ||
  "ynglobalstyle - women's fashion online in India: kurtis, sarees, dresses and more. Pay securely with UPI.";
export const APP_LOGO = process.env.NEXT_PUBLIC_APP_LOGO || "/images/logo.svg";

// ---------------------------------------------------------------------------
// Product categories
// The store sells women's clothing (adult sizes) only. Admins must pick one of
// these when creating or editing a product. Add or rename entries here.
// ---------------------------------------------------------------------------
export const PRODUCT_CATEGORIES = [
  "Kurtas & Kurtis",
  "Kurta Sets & Suits",
  "Sarees",
  "Lehengas",
  "Dresses",
  "Tops & Tunics",
  "Co-ord Sets",
  "Jeans & Trousers",
  "Skirts & Palazzos",
  "Dupattas & Stoles",
  "Nightwear & Loungewear",
  "Winterwear",
];

// ---------------------------------------------------------------------------
// Currency / locale
// ---------------------------------------------------------------------------
export const CURRENCY = "INR";
export const CURRENCY_SYMBOL = "₹";
export const LOCALE = "en-IN";
// All dates and times are shown in Indian time, whatever time zone the
// server (Vercel runs on UTC) or the visitor's device is in.
export const TIME_ZONE = "Asia/Kolkata";

// ---------------------------------------------------------------------------
// Pricing rules (all amounts in rupees)
// ---------------------------------------------------------------------------
// Reads a number from env; falls back only when unset or invalid (0 is allowed)
const envNumber = (value: string | undefined, fallback: number) => {
  if (value === undefined || value.trim() === "") return fallback;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};
export const FREE_SHIPPING_THRESHOLD = envNumber(
  process.env.FREE_SHIPPING_THRESHOLD,
  999
);
export const SHIPPING_PRICE = envNumber(process.env.SHIPPING_PRICE, 99);
// Indian retail prices are normally shown GST-inclusive, so no tax is added on
// top by default. Set TAX_RATE (e.g. 0.05 for 5%) if you want it added at checkout.
export const TAX_RATE = envNumber(process.env.TAX_RATE, 0);

// ---------------------------------------------------------------------------
// UPI payment details (set these in your .env)
// ---------------------------------------------------------------------------
export const UPI_ID = process.env.UPI_ID || "";
export const UPI_PAYEE_NAME = process.env.UPI_PAYEE_NAME || APP_NAME;

// ---------------------------------------------------------------------------
// Seller details printed on invoices (all optional)
// If STORE_GSTIN is set, the invoice is titled "Tax Invoice".
// ---------------------------------------------------------------------------
export const STORE_ADDRESS = process.env.STORE_ADDRESS || "";
export const STORE_PHONE = process.env.STORE_PHONE || "";
export const STORE_EMAIL = process.env.STORE_EMAIL || "";
export const STORE_GSTIN = process.env.STORE_GSTIN || "";
// Trailing slashes are removed so links like `${SERVER_URL}/invoice/x` are clean
export const SERVER_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000"
).replace(/\/+$/, "");
export const LATEST_PRODUCTS_LIMIT =
  Number(process.env.LATEST_PRODUCTS_LIMIT) || 4;
export const signInDefaultValues = {
  email: "",
  password: "",
};
export const signUpDefaultValues = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};
export const shippingAddressDefaultValues = {
  fullName: "",
  streetAddress: "",
  city: "",
  postalCode: "",
  country: "India",
};
// UPI is the only supported payment method. This is intentionally not read
// from env so an old PAYMENT_METHODS value cannot re-enable removed gateways.
export const PAYMENT_METHODS = ["UPI"];
export const DEFAULT_PAYMENT_METHOD = "UPI";

export const PAGE_SIZE = Number(process.env.PAGE_SIZE) || 12;

export const productDefaultValues = {
  name: "",
  slug: "",
  category: "",
  images: [],
  brand: "",
  description: "",
  price: "0",
  stock: 0,
  rating: "0",
  numReviews: "0",
  isFeatured: false,
  banner: null,
};
export const USER_ROLES = process.env.USER_ROLES
  ? process.env.USER_ROLES.split(", ")
  : ["admin", "user"];

export const reviewFormDefaultValues = {
  title: "",
  comment: "",
  rating: 0,
};
export const SENDER_EMAIL = process.env.SENDER_EMAIL || "onboarding@resend.dev";
