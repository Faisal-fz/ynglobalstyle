// Gives an existing user the admin role.
// Usage:  npm run make-admin -- you@example.com
// The user must sign up on the website first.
import "dotenv/config";
import { neon } from "@neondatabase/serverless";

const email = process.argv[2]?.trim().toLowerCase();

if (!email || !email.includes("@")) {
  console.error("Usage: npm run make-admin -- you@example.com");
  process.exit(1);
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Add it to your .env file.");
  process.exit(1);
}

// Uses Neon's HTTPS driver (port 443), so it works even on networks where a
// direct Postgres connection on port 5432 fails.
const sql = neon(process.env.DATABASE_URL);

const rows = await sql`
  UPDATE "User" SET role = 'admin', "updatedAt" = now()
  WHERE lower(email) = ${email}
  RETURNING name, email, role`;

if (rows.length === 0) {
  console.error(
    `No user found with email "${email}". Sign up on the website first, then run this again.`
  );
  process.exit(1);
}

console.log(`Done: ${rows[0].name} (${rows[0].email}) is now an admin.`);
console.log("Sign out and sign in again on the website to see the Admin menu.");
