// Adds dummy products (INR prices) so you can see the store working.
// Safe: it only adds products. It never deletes or changes users or orders,
// and running it twice does not create duplicates.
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

const img = (name) => `/images/sample-products/${name}`;

const products = [
  {
    name: "Classic Stretch Polo Shirt",
    slug: "classic-stretch-polo-shirt",
    category: "Men's Shirts",
    description:
      "Breathable cotton-blend polo with a little stretch for all-day comfort. Perfect for office casuals or weekends.",
    images: [img("p1-1.jpg"), img("p1-2.jpg")],
    price: 799,
    rating: 4.5,
    numReviews: 10,
    stock: 15,
    isFeatured: true,
    banner: "/images/banner-1.jpg",
  },
  {
    name: "Premium Long Sleeve Formal Shirt",
    slug: "premium-long-sleeve-formal-shirt",
    category: "Men's Shirts",
    description:
      "Crisp, wrinkle-resistant formal shirt with a tailored fit. Ideal for meetings, weddings and festive occasions.",
    images: [img("p2-1.jpg"), img("p2-2.jpg")],
    price: 1299,
    rating: 4.2,
    numReviews: 8,
    stock: 10,
    isFeatured: true,
    banner: "/images/banner-2.jpg",
  },
  {
    name: "Classic Fit Cotton Dress Shirt",
    slug: "classic-fit-cotton-dress-shirt",
    category: "Men's Shirts",
    description:
      "Soft 100% cotton dress shirt in a classic fit. A timeless wardrobe essential.",
    images: [img("p3-1.jpg"), img("p3-2.jpg")],
    price: 1499,
    rating: 4.9,
    numReviews: 3,
    stock: 0, // shows how an out-of-stock product looks
    isFeatured: false,
    banner: null,
  },
  {
    name: "Slim Fit Stretch Shirt",
    slug: "slim-fit-stretch-shirt",
    category: "Men's Shirts",
    description:
      "Modern slim fit with flexible stretch fabric that moves with you.",
    images: [img("p4-1.jpg"), img("p4-2.jpg")],
    price: 649,
    rating: 3.6,
    numReviews: 5,
    stock: 20,
    isFeatured: false,
    banner: null,
  },
  {
    name: "Oxford Button-Down Shirt",
    slug: "oxford-button-down-shirt",
    category: "Men's Shirts",
    description:
      "Textured oxford fabric with a button-down collar. Smart enough for work, relaxed enough for the weekend.",
    images: [img("p5-1.jpg"), img("p5-2.jpg")],
    price: 1199,
    rating: 4.7,
    numReviews: 18,
    stock: 6,
    isFeatured: false,
    banner: null,
  },
  {
    name: "Pink Fleece Hoodie",
    slug: "pink-fleece-hoodie",
    category: "Men's Sweatshirts",
    description:
      "Soft brushed-fleece hoodie with a kangaroo pocket. Cosy for winter evenings.",
    images: [img("p6-1.jpg"), img("p6-2.jpg")],
    price: 1899,
    rating: 4.6,
    numReviews: 12,
    stock: 8,
    isFeatured: false,
    banner: null,
  },
  {
    name: "Straight Fit Denim Jeans",
    slug: "straight-fit-denim-jeans",
    category: "Men's Jeans",
    description:
      "Durable mid-rise denim in a comfortable straight fit. Pairs with everything.",
    images: [img("zaraJeans-1.jpg"), img("zaraJeans-2.jpg")],
    price: 1599,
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
    images: [img("p4-1.jpg")],
    price: 1,
    rating: 0,
    numReviews: 0,
    stock: 100,
    isFeatured: false,
    banner: null,
  },
];

const slugs = products.map((p) => p.slug);

if (process.argv.includes("--remove")) {
  const removed = await sql`
    DELETE FROM "Product" WHERE slug = ANY(${slugs}) RETURNING slug`;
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
