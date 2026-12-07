// ---------------------------------------------------------------------------
// Branding
// To change the logo later, either replace the file public/images/logo.svg
// (keep the same name) or set NEXT_PUBLIC_APP_LOGO to a new path/URL.
// ---------------------------------------------------------------------------
export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "ynglobalstyle";
export const APP_DESCRIPTION =
  process.env.NEXT_PUBLIC_APP_DESCRIPTION ||
  "ynglobalstyle - shop the latest fashion online in India. Pay securely with UPI.";
export const APP_LOGO = process.env.NEXT_PUBLIC_APP_LOGO || "/images/logo.svg";

// ---------------------------------------------------------------------------
// Currency / locale
// ---------------------------------------------------------------------------
export const CURRENCY = "INR";
export const CURRENCY_SYMBOL = "₹";
export const LOCALE = "en-IN";

// ---------------------------------------------------------------------------
// Pricing rules (all amounts in rupees)
// ---------------------------------------------------------------------------
export const FREE_SHIPPING_THRESHOLD =
  Number(process.env.FREE_SHIPPING_THRESHOLD) || 999;
export const SHIPPING_PRICE = Number(process.env.SHIPPING_PRICE) || 99;
// Indian retail prices are normally shown GST-inclusive, so no tax is added on
// top by default. Set TAX_RATE (e.g. 0.05 for 5%) if you want it added at checkout.
export const TAX_RATE = Number(process.env.TAX_RATE) || 0;

// ---------------------------------------------------------------------------
// UPI payment details (set these in your .env)
// ---------------------------------------------------------------------------
export const UPI_ID = process.env.UPI_ID || "";
export const UPI_PAYEE_NAME = process.env.UPI_PAYEE_NAME || APP_NAME;
export const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";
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
