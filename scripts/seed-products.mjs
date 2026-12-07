// Adds dummy women's clothing products (INR prices) so you can see the store
// working. Safe: it only adds products. It never deletes or changes users or
// orders, and running it twice does not create duplicates.
//
//   Add:     npm run seed:products
//   Remove:  npm run seed:products -- --remove
//
// Remove the dummy products before you launch the store.
import "dotenv/config";
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Add it to your .env file.");
  process.exit(1);
}
// HTTPS driver (port 443): works even where port 5432 / IPv6 is blocked
const sql = neon(process.env.DATABASE_URL);

// The images in public/images/sample-products are simple illustrations
// (placeholders), only for testing the store. Use real photos for real products.
const img = (name) => `/images/sample-products/${name}`;

const products = [
  {
    name: "Floral Print Cotton Anarkali Kurti",
    slug: "floral-print-cotton-anarkali-kurti",
    category: "Kurtas & Kurtis",
    description:
      "Breathable cotton Anarkali kurti with an all-over floral print and flared hem. Easy to style for work or festive days.",
    images: [img("kurti.svg")],
    price: 799,
    rating: 4.5,
    numReviews: 10,
    stock: 15,
    isFeatured: true,
    banner: "/images/banner-1.svg",
  },
  {
    name: "Banarasi Silk Saree with Blouse Piece",
    slug: "banarasi-silk-saree-with-blouse-piece",
    category: "Sarees",
    description:
      "Banarasi-style silk saree with a zari border and an unstitched blouse piece. Made for weddings and celebrations.",
    images: [img("saree.svg")],
    price: 2499,
    rating: 4.2,
    numReviews: 8,
    stock: 10,
    isFeatured: true,
    banner: "/images/banner-2.svg",
  },
  {
    name: "Embroidered Kurta, Pant & Dupatta Set",
    slug: "embroidered-kurta-pant-dupatta-set",
    category: "Kurta Sets & Suits",
    description:
      "Three-piece set with a thread-embroidered kurta, straight pants and a soft chiffon dupatta.",
    images: [img("kurta-set.svg")],
    price: 1899,
    rating: 4.9,
    numReviews: 3,
    stock: 0, // shows how an out-of-stock product looks
    isFeatured: false,
    banner: null,
  },
  {
    name: "Rayon A-Line Midi Dress",
    slug: "rayon-a-line-midi-dress",
    category: "Dresses",
    description:
      "Flowy rayon midi dress with an A-line silhouette and tie-up waist. Light and comfortable for summer.",
    images: [img("dress.svg")],
    price: 1099,
    rating: 3.6,
    numReviews: 5,
    stock: 20,
    isFeatured: false,
    banner: null,
  },
  {
    name: "Georgette Ruffle Top",
    slug: "georgette-ruffle-top",
    category: "Tops & Tunics",
    description:
      "Lightweight georgette top with ruffle sleeves. Pairs well with jeans, trousers or skirts.",
    images: [img("top.svg")],
    price: 649,
    rating: 4.7,
    numReviews: 18,
    stock: 6,
    isFeatured: false,
    banner: null,
  },
  {
    name: "Printed Cotton Co-ord Set",
    slug: "printed-cotton-co-ord-set",
    category: "Co-ord Sets",
    description:
      "Matching printed shirt-style top and relaxed pants in soft cotton. Wear together or mix and match.",
    images: [img("co-ord.svg")],
    price: 1499,
    rating: 4.6,
    numReviews: 12,
    stock: 8,
    isFeatured: false,
    banner: null,
  },
  {
    name: "High-Rise Straight Fit Women's Jeans",
    slug: "high-rise-straight-fit-womens-jeans",
    category: "Jeans & Trousers",
    description:
      "Stretchable high-rise denim in a flattering straight fit. Pairs with kurtis and tops alike.",
    images: [img("jeans.svg")],
    price: 1299,
    rating: 4.3,
    numReviews: 9,
    stock: 12,
    isFeatured: false,
    banner: null,
  },
  {
    // For testing UPI payments with a real ₹1 payment
    name: "Test Product - Rs 1 (for payment testing)",
    slug: "test-product-1-rupee",
    category: "Test",
    description:
      "Use this to test the UPI payment flow with a ₹1 payment. Remove before launch.",
    images: [img("top.svg")],
    price: 1,
    rating: 0,
    numReviews: 0,
    stock: 100,
    isFeatured: false,
    banner: null,
  },
];

// Men's dummy products added by an earlier version of this script.
// Kept here so --remove also clears them out of the database.
const oldSlugs = [
  "classic-stretch-polo-shirt",
  "premium-long-sleeve-formal-shirt",
  "classic-fit-cotton-dress-shirt",
  "slim-fit-stretch-shirt",
  "oxford-button-down-shirt",
  "pink-fleece-hoodie",
  "straight-fit-denim-jeans",
];

const slugs = products.map((p) => p.slug);

if (process.argv.includes("--remove")) {
  const removed = await sql`
    DELETE FROM "Product" WHERE slug = ANY(${[...slugs, ...oldSlugs]})
    RETURNING slug`;
  console.log(`Removed ${removed.length} dummy product(s).`);
  process.exit(0);
}

let added = 0;
for (const p of products) {
  const rows = await sql`
    INSERT INTO "Product"
      (name, slug, category, description, images, brand, price, rating,
       "numReviews", stock, "isFeatured", banner)
    VALUES
      (${p.name}, ${p.slug}, ${p.category}, ${p.description}, ${p.images},
       'ynglobalstyle', ${p.price}, ${p.rating}, ${p.numReviews}, ${p.stock},
       ${p.isFeatured}, ${p.banner})
    ON CONFLICT (slug) DO NOTHING
    RETURNING slug`;
  added += rows.length;
}

const [{ count }] = await sql`SELECT count(*)::int AS count FROM "Product"`;
console.log(
  `Added ${added} dummy product(s) (${products.length - added} already existed). Total products: ${count}.`
);
console.log("Refresh http://localhost:3000 to see them.");
