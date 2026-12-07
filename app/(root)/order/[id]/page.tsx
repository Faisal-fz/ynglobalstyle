import { getOrderById } from "@/lib/actions/order.actions";
import { notFound } from "next/navigation";
import { PaymentResult, ShippingAddress } from "@/types";
import OrderDetailsTable from "./order-details-table";
import { auth } from "@/auth";
import { UPI_ID, UPI_PAYEE_NAME } from "@/lib/constants";
import { buildUpiLink, isValidUpiId } from "@/lib/upi";
export const metadata = {
  title: "Order Details",
};

const OrderDetailsPage = async (props: {
  params: Promise<{
    id: string;
  }>;
}) => {
  const session = await auth();
  const isAdmin = session?.user?.role === "admin";

  const params = await props.params;

  const { id } = params;

  const order = await getOrderById(id);
  if (!order) notFound();

  // Customers can only see their own orders
  if (!isAdmin && order.userId !== session?.user?.id) notFound();

  // Build the UPI payment link / QR code for unpaid UPI orders
  let upiLink: string | null = null;
  if (order.paymentMethod === "UPI" && !order.isPaid && isValidUpiId(UPI_ID)) {
    upiLink = buildUpiLink({
      upiId: UPI_ID,
      payeeName: UPI_PAYEE_NAME,
      amount: order.totalPrice.toString(),
      orderId: order.id,
    });
  }

  const paymentResult = order.paymentResult as PaymentResult | null;

  return (
    <>
      <OrderDetailsTable
        order={{
          ...order,
          itemsPrice: order.itemsPrice.toString(),
          shippingPrice: order.shippingPrice.toString(),
          taxPrice: order.taxPrice.toString(),
          totalPrice: order.totalPrice.toString(),
          orderItems: order.orderItems.map((item) => ({
            ...item,
            price: item.price.toString(),
          })),
          shippingAddress: order.shippingAddress as ShippingAddress,
        }}
        upi={{
          upiId: UPI_ID,
          payeeName: UPI_PAYEE_NAME,
          link: upiLink,
          submittedUtr: paymentResult?.id || null,
        }}
        isAdmin={isAdmin}
      />
    </>
  );
};

export default OrderDetailsPage;
