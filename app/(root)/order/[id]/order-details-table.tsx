"use client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDateTime, formatId } from "@/lib/utils";
import { Order } from "@/types";
import Link from "next/link";
import Image from "next/image";
import { deliverOrder, verifyUpiPayment } from "@/lib/actions/order.actions";
import { toast } from "sonner";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import UpiPayment from "./upi-payment";
import { Download } from "lucide-react";
const OrderDetailsTable = ({
  order,
  upi,
  isAdmin,
}: {
  order: Omit<Order, "paymentResult">;
  upi: {
    upiId: string;
    payeeName: string;
    link: string | null;
    submittedUtr: string | null;
  };
  isAdmin: boolean;
}) => {
  const {
    id,
    shippingAddress,
    orderItems,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
    paymentMethod,
    isPaid,
    paidAt,
    isDelivered,
    deliveredAt,
  } = order;

  // Admin: verify the customer's UPI payment (UTR) and mark the order as paid
  const VerifyUpiPaymentButton = () => {
    const [isPending, startTransition] = useTransition();
    return (
      <Button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await verifyUpiPayment(order.id);
            if (!res.success) {
              toast.error(res.message);
              return;
            }
            toast.success(res.message);
          })
        }
      >
        {isPending ? "processing..." : "Verify & Mark As Paid"}
      </Button>
    );
  };
  // Button To mark the order as delivered
  const MarkAsDeliveredButton = () => {
    const [isPending, startTransition] = useTransition();
    return (
      <Button
        type="button"
        disabled={isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await deliverOrder(order.id);
            if (!res.success) {
              toast.error(res.message);
              return;
            }
            toast.success(res.message);
          })
        }
      >
        {isPending ? "processing..." : "Mark As Delivered"}
      </Button>
    );
  };
  return (
    <>
      <h1 className="py-4 text-2xl">Order {formatId(id)}</h1>
      <div className="grid md:grid-cols-3 md:gap-5">
        <div className="col-span-2 space-y-4 overflow-x-auto">
          <Card>
            <CardContent className="p-4 gap-4">
              <h2 className="text-xl pb-4">Payment Method</h2>
              <p>{paymentMethod}</p>
              {upi.submittedUtr && (
                <p className="text-sm text-muted-foreground">
                  UTR / Reference No:{" "}
                  <span className="font-mono">{upi.submittedUtr}</span>
                </p>
              )}
              {isPaid ? (
                <Badge variant="secondary">
                  Paid at {formatDateTime(paidAt!).dateTime}
                </Badge>
              ) : upi.submittedUtr ? (
                <Badge variant="outline">Payment verification pending</Badge>
              ) : (
                <Badge variant="destructive">Not paid</Badge>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 gap-4">
              <h2 className="text-xl pb-4">Shipping Address</h2>
              <p>{shippingAddress.fullName}</p>
              <p>
                {shippingAddress.streetAddress}, {shippingAddress.city},{" "}
                {shippingAddress.postalCode}, {shippingAddress.country}{" "}
              </p>
              {isDelivered ? (
                <Badge variant="secondary">
                  Delivered at {formatDateTime(deliveredAt!).dateTime}
                </Badge>
              ) : (
                <Badge variant="destructive">Not delivered</Badge>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 gap-4">
              <h2 className="text-xl pb-4">Order Items</h2>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orderItems.map((item) => (
                    <TableRow key={item.slug}>
                      <TableCell>
                        <Link
                          href={`/product/${item.slug}`}
                          className="flex items-center"
                        >
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={50}
                            height={50}
                          ></Image>
                          <span className="px-2">{item.name}</span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <span className="px-2">{item.qty}</span>
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(item.price)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardContent className="p-4 gap-4 space-y-4">
            <div className="flex justify-between">
              <div>Items</div>
              <div>{formatCurrency(itemsPrice)}</div>
            </div>
            <div className="flex justify-between">
              <div>Tax</div>
              <div>{formatCurrency(taxPrice)}</div>
            </div>
            <div className="flex justify-between">
              <div>Shipping</div>
              <div>{formatCurrency(shippingPrice)}</div>
            </div>
            <div className="flex justify-between">
              <div>Total</div>
              <div>{formatCurrency(totalPrice)}</div>
            </div>

            {/* UPI Payment (customer) */}
            {!isAdmin && !isPaid && paymentMethod === "UPI" && (
              <UpiPayment
                orderId={id}
                amount={totalPrice}
                upiId={upi.upiId}
                payeeName={upi.payeeName}
                upiLink={upi.link}
                submittedUtr={upi.submittedUtr}
              />
            )}
            {/* UPI Payment verification (admin) */}
            {isAdmin && !isPaid && paymentMethod === "UPI" &&
              (upi.submittedUtr ? (
                <VerifyUpiPaymentButton />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Waiting for the customer to pay and submit a UTR.
                </p>
              ))}
            {isAdmin && isPaid && !isDelivered && <MarkAsDeliveredButton />}
            {/* Invoice is available once the payment is verified */}
            {isPaid && (
              <Button asChild variant="outline" className="w-full">
                <Link href={`/invoice/${id}`} target="_blank">
                  <Download className="w-4 h-4" /> Download Invoice
                </Link>
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default OrderDetailsTable;
