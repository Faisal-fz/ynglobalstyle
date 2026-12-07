import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { getOrderById } from "@/lib/actions/order.actions";
import {
  APP_NAME,
  STORE_ADDRESS,
  STORE_EMAIL,
  STORE_GSTIN,
  STORE_PHONE,
} from "@/lib/constants";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { PaymentResult, ShippingAddress } from "@/types";
import PrintButton from "./print-button";

export const metadata = {
  title: "Invoice",
};

// Short, readable invoice number derived from the order id
const invoiceNumber = (orderId: string) =>
  `INV-${orderId.replace(/-/g, "").slice(-8).toUpperCase()}`;

const InvoicePage = async (props: { params: Promise<{ id: string }> }) => {
  const { id } = await props.params;

  const session = await auth();
  if (!session?.user?.id) redirect(`/sign-in?callbackUrl=/invoice/${id}`);
  const isAdmin = session.user.role === "admin";

  const order = await getOrderById(id);
  if (!order) notFound();

  // Customers can only see their own invoices
  if (!isAdmin && order.userId !== session.user.id) notFound();

  // Invoices are issued only after the payment has been verified
  if (!order.isPaid) {
    return (
      <div className="max-w-xl mx-auto p-8 text-center space-y-4">
        <h1 className="text-2xl font-bold">Invoice not available yet</h1>
        <p className="text-muted-foreground">
          Your invoice will be available here once we have verified your
          payment. We will also email you a receipt.
        </p>
        <Link href={`/order/${id}`} className="underline">
          Back to order
        </Link>
      </div>
    );
  }

  const address = order.shippingAddress as ShippingAddress;
  const payment = order.paymentResult as PaymentResult | null;
  const title = STORE_GSTIN ? "Tax Invoice" : "Invoice";

  return (
    // Always black on white, also in dark mode, so it prints correctly
    <div className="min-h-screen bg-white text-black">
      <div className="max-w-3xl mx-auto p-6 sm:p-10 space-y-8 print:p-0">
        <div className="flex gap-3 print:hidden">
          <PrintButton />
          <Link
            href={`/order/${id}`}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm"
          >
            Back to order
          </Link>
        </div>

        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between gap-6 border-b border-gray-300 pb-6">
          <div className="space-y-1">
            <p className="text-2xl font-bold">{APP_NAME}</p>
            {STORE_ADDRESS && (
              <p className="text-sm whitespace-pre-line">{STORE_ADDRESS}</p>
            )}
            {STORE_PHONE && <p className="text-sm">Phone: {STORE_PHONE}</p>}
            {STORE_EMAIL && <p className="text-sm">Email: {STORE_EMAIL}</p>}
            {STORE_GSTIN && <p className="text-sm">GSTIN: {STORE_GSTIN}</p>}
          </div>
          <div className="sm:text-right space-y-1">
            <p className="text-xl font-semibold uppercase tracking-wide">
              {title}
            </p>
            <p className="text-sm">
              Invoice No: <strong>{invoiceNumber(order.id)}</strong>
            </p>
            <p className="text-sm">
              Invoice Date: {formatDateTime(order.paidAt!).dateOnly}
            </p>
            <p className="text-sm">
              Order Date: {formatDateTime(order.createdAt).dateOnly}
            </p>
          </div>
        </div>

        {/* Billed to */}
        <div className="grid sm:grid-cols-2 gap-6">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase text-gray-500">
              Billed &amp; shipped to
            </p>
            <p className="font-medium">{address.fullName}</p>
            <p className="text-sm">{address.streetAddress}</p>
            <p className="text-sm">
              {address.city} - {address.postalCode}, {address.country}
            </p>
            {order.user?.email && (
              <p className="text-sm">{order.user.email}</p>
            )}
          </div>
          <div className="space-y-1 sm:text-right">
            <p className="text-xs font-semibold uppercase text-gray-500">
              Payment
            </p>
            <p className="text-sm">Method: {order.paymentMethod}</p>
            {payment?.id && (
              <p className="text-sm">UPI Ref No (UTR): {payment.id}</p>
            )}
            <p className="text-sm font-semibold text-green-700">PAID</p>
          </div>
        </div>

        {/* Items */}
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-300 text-left">
              <th className="py-2">#</th>
              <th className="py-2">Item</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Price</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.orderItems.map((item, index) => (
              <tr key={item.productId} className="border-b border-gray-200">
                <td className="py-2">{index + 1}</td>
                <td className="py-2">{item.name}</td>
                <td className="py-2 text-right">{item.qty}</td>
                <td className="py-2 text-right">
                  {formatCurrency(item.price.toString())}
                </td>
                <td className="py-2 text-right">
                  {formatCurrency(Number(item.price) * item.qty)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-full sm:w-72 space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(order.itemsPrice.toString())}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{formatCurrency(order.shippingPrice.toString())}</span>
            </div>
            {Number(order.taxPrice) > 0 && (
              <div className="flex justify-between">
                <span>Tax</span>
                <span>{formatCurrency(order.taxPrice.toString())}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-gray-300 pt-2 text-base font-bold">
              <span>Total</span>
              <span>{formatCurrency(order.totalPrice.toString())}</span>
            </div>
            {Number(order.taxPrice) === 0 && (
              <p className="text-xs text-gray-500 text-right">
                Prices are inclusive of all taxes.
              </p>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-gray-500 border-t border-gray-300 pt-6">
          Thank you for shopping with {APP_NAME}! This is a computer-generated
          invoice and does not require a signature.
        </p>
      </div>
    </div>
  );
};

export default InvoicePage;
