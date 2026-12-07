-- Sizes a product comes in (empty = free size)
ALTER TABLE "public"."Product" ADD COLUMN "sizes" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- Size chosen for each order line ("" for free-size / older orders)
ALTER TABLE "public"."OrderItem" ADD COLUMN "size" TEXT NOT NULL DEFAULT '';

-- The same product can appear once per size in an order
ALTER TABLE "public"."OrderItem" DROP CONSTRAINT "orderItems_orderId_productId_pk";
ALTER TABLE "public"."OrderItem" ADD CONSTRAINT "orderItems_orderId_productId_size_pk" PRIMARY KEY ("orderId", "productId", "size");
