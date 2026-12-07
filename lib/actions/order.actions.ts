"use server";

import { isRedirectError } from "next/dist/client/components/redirect-error";
import { formatError } from "../utils";
import { auth } from "@/auth";
import { getMyCart } from "./cart.actions";
import { getUserById } from "./user.actions";
import { redirect } from "next/navigation";
import { insertOrderSchema, upiPaymentSchema } from "../validator";
import { prisma } from "@/db/prisma";
import { convertToPlainObject } from "../utils";
import { revalidatePath } from "next/cache";
import { PAGE_SIZE, PAYMENT_METHODS } from "../constants";
import { UPI_PAYMENT_STATUS } from "../upi";
import { assertAdmin } from "../auth-guard";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { CartItem, PaymentResult, ShippingAddress } from "@/types";
import { sendPurchaseReceipt } from "@/email";
// Create an order
export async function createOrder() {
  try {
    const session = await auth();
    if (!session) throw new Error("User is not authenticated");

    const cart = await getMyCart();
    const userId = session?.user?.id;
    if (!userId) throw new Error("User not found");

    const user = await getUserById(userId);

    if (!cart || cart.items.length === 0) {
      return {
        success: false,
        message: "Your cart is empty",
        redirectTo: "/cart",
      };
    }
    if (!user.address) {
      return {
        success: false,
        message: "Please add a shipping address",
        redirectTo: "/shipping-address",
      };
    }
    if (!user.paymentMethod || !PAYMENT_METHODS.includes(user.paymentMethod)) {
      return {
        success: false,
        message: "Please select a payment method",
        redirectTo: "/payment-method",
      };
    }

    const order = insertOrderSchema.parse({
      userId: user.id,
      shippingAddress: user.address,
      paymentMethod: user.paymentMethod,
      itemsPrice: cart.itemsPrice,
      shippingPrice: cart.shippingPrice,
      taxPrice: cart.taxPrice,
      totalPrice: cart.totalPrice,
    });

    const insertedOrderId = await prisma.$transaction(async (tx) => {
      const insertedOrder = await tx.order.create({ data: order });
      for (const item of cart.items as CartItem[]) {
        await tx.orderItem.create({
          data: {
            ...item,
            price: item.price,
            orderId: insertedOrder.id,
          },
        });
      }
      await tx.cart.update({
        where: { id: cart.id },
        data: {
          items: [],
          totalPrice: 0,
          shippingPrice: 0,
          taxPrice: 0,
          itemsPrice: 0,
        },
      });

      return insertedOrder.id;
    });

    if (!insertedOrderId) throw new Error("Order not created");

    return {
      success: true,
      message: "Order successfully created",
      redirectTo: `/order/${insertedOrderId}`,
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return { success: false, message: formatError(error) };
  }
}
export async function getOrderById(orderId: string) {
  const data = await prisma.order.findFirst({
    where: {
      id: orderId,
    },
    include: {
      orderItems: true,
      user: { select: { name: true, email: true } },
    },
  });
  return convertToPlainObject(data);
}
// Customer submits the UTR / UPI reference number after paying via UPI.
// The order stays unpaid until an admin verifies the payment.
export async function submitUpiPayment(data: z.infer<typeof upiPaymentSchema>) {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new Error("User is not authenticated");

    const { orderId, utr } = upiPaymentSchema.parse(data);

    const order = await prisma.order.findFirst({ where: { id: orderId } });
    if (!order) throw new Error("Order not found");
    if (order.userId !== session.user.id)
      throw new Error("You are not authorized to update this order");
    if (order.paymentMethod !== "UPI")
      throw new Error("This order is not a UPI order");
    if (order.isPaid) throw new Error("Order is already paid");

    // The same UTR cannot be used for two different orders
    const duplicate = await prisma.order.findFirst({
      where: {
        id: { not: orderId },
        paymentResult: { path: ["id"], equals: utr },
      },
      select: { id: true },
    });
    if (duplicate)
      throw new Error("This UTR has already been used for another order");

    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentResult: {
          id: utr,
          status: UPI_PAYMENT_STATUS.PENDING_VERIFICATION,
          email_address: session.user.email ?? "",
          pricePaid: order.totalPrice.toString(),
        },
      },
    });

    revalidatePath(`/order/${orderId}`);

    return {
      success: true,
      message:
        "Thank you! We have received your payment details and will confirm your order shortly.",
    };
  } catch (err) {
    return { success: false, message: formatError(err) };
  }
}

// Admin verifies the UTR against the bank / UPI statement and marks it paid
export async function verifyUpiPayment(orderId: string) {
  try {
    await assertAdmin();

    const order = await prisma.order.findFirst({ where: { id: orderId } });
    if (!order) throw new Error("Order not found");

    const submitted = order.paymentResult as PaymentResult | null;
    if (!submitted?.id)
      throw new Error("The customer has not submitted a UTR for this order yet");

    await updateOrderToPaid({
      orderId,
      paymentResult: { ...submitted, status: UPI_PAYMENT_STATUS.VERIFIED },
    });

    revalidatePath(`/order/${orderId}`);
    return { success: true, message: "Payment verified. Order marked as paid" };
  } catch (err) {
    return { success: false, message: formatError(err) };
  }
}
export async function updateOrderToPaid({
  orderId,
  paymentResult,
}: {
  orderId: string;
  paymentResult?: PaymentResult;
}) {
  // Find the order in the database and include the order items
  const order = await prisma.order.findFirst({
    where: {
      id: orderId,
    },
    include: {
      orderItems: true,
    },
  });

  if (!order) throw new Error("Order not found");

  if (order.isPaid) throw new Error("Order is already paid");

  // Transaction to update the order and update the product quantities
  await prisma.$transaction(async (tx) => {
    // Update all item quantities in the database
    for (const item of order.orderItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: -item.qty } },
      });
    }

    // Set the order to paid
    await tx.order.update({
      where: { id: orderId },
      data: {
        isPaid: true,
        paidAt: new Date(),
        paymentResult,
      },
    });
  });

  // Get the updated order after the transaction
  const updatedOrder = await prisma.order.findFirst({
    where: {
      id: orderId,
    },
    include: {
      orderItems: true,
      user: { select: { name: true, email: true } },
    },
  });

  if (!updatedOrder) {
    throw new Error("Order not found");
  }

  sendPurchaseReceipt({
    order: {
      ...updatedOrder,
      shippingAddress: updatedOrder.shippingAddress as ShippingAddress,
      paymentResult: updatedOrder.paymentResult as PaymentResult,
      itemsPrice: updatedOrder.itemsPrice.toString(),
      shippingPrice: updatedOrder.shippingPrice.toString(),
      taxPrice: updatedOrder.taxPrice.toString(),
      totalPrice: updatedOrder.totalPrice.toString(),
      orderItems: updatedOrder.orderItems.map((item) => ({
        ...item,
        price: item.price.toString(),
      })),
    },
  });
}

// Get User Orders
export async function getMyOrders({
  limit = PAGE_SIZE,
  page,
}: {
  limit?: number;
  page: number;
}) {
  const session = await auth();
  if (!session) throw new Error("User is not authenticated");

  const data = await prisma.order.findMany({
    where: { userId: session?.user?.id! },
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: (page - 1) * limit,
  });

  const dataCount = await prisma.order.count({
    where: { userId: session?.user?.id! },
  });

  return {
    data,
    totalPages: Math.ceil(dataCount / limit),
  };
}

export async function getOrderSummary() {
  //types of salesData
  type SalesDataType = {
    month: string;
    totalSales: number;
  }[];
  // get count of each resources
  const ordersCount = await prisma.order.count();
  const productsCount = await prisma.product.count();
  const usersCount = await prisma.user.count();

  //cal totalSales
  const totalSales = await prisma.order.aggregate({
    _sum: { totalPrice: true },
  });

  // Get monthly sales
  const salesDataRaw = await prisma.$queryRaw<
    Array<{ month: string; totalSales: Prisma.Decimal }>
  >`SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata', 'MM/YY') as "month", sum("totalPrice") as "totalSales" FROM "Order" GROUP BY 1`;

  const salesData: SalesDataType = salesDataRaw.map((entry) => ({
    month: entry.month,
    totalSales: Number(entry.totalSales), // Convert Decimal to number
  }));

  // Get latest sales
  const latestOrders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { name: true } },
    },
    take: 6,
  });
  return {
    ordersCount,
    productsCount,
    usersCount,
    totalSales,
    latestOrders,
    salesData,
  };
}
// Get All Orders (Admin)
export async function getAllOrders({
  limit = PAGE_SIZE,
  page,
  query,
}: {
  query: string;
  limit?: number;
  page: number;
}) {
  const queryFilter: Prisma.OrderWhereInput =
    query && query !== "all"
      ? {
          user: {
            name: {
              contains: query,
              mode: "insensitive",
            } as Prisma.StringFilter,
          },
        }
      : {};

  const data = await prisma.order.findMany({
    where: {
      ...queryFilter,
    },
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: (page - 1) * limit,
    include: { user: { select: { name: true } } },
  });
  const dataCount = await prisma.order.count();
  return {
    data,
    totalPages: Math.ceil(dataCount / limit),
  };
}
// Delete Order
export async function deleteOrder(id: string) {
  try {
    await assertAdmin();
    await prisma.order.delete({ where: { id } });

    revalidatePath("/admin/orders");

    return {
      success: true,
      message: "Order deleted successfully",
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
// Update Order To Delivered
export async function deliverOrder(orderId: string) {
  try {
    await assertAdmin();
    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
      },
    });

    if (!order) throw new Error("Order not found");
    if (!order.isPaid) throw new Error("Order is not paid");

    await prisma.order.update({
      where: { id: orderId },
      data: {
        isDelivered: true,
        deliveredAt: new Date(),
      },
    });

    revalidatePath(`/order/${orderId}`);

    return { success: true, message: "Order delivered successfully" };
  } catch (err) {
    return { success: false, message: formatError(err) };
  }
}
