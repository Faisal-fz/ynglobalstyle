import { Resend } from "resend";
import { SENDER_EMAIL, APP_NAME } from "@/lib/constants";
import { Order } from "@/types";
import PurchaseReceiptEmail from "./purchase-receipt";

// The Resend client is created only when an email is actually sent, so the
// build (and pages that import this file) never need RESEND_API_KEY.
export const sendPurchaseReceipt = async ({ order }: { order: Order }) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is not set; receipt email not sent.");
    return;
  }

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: `${APP_NAME} <${SENDER_EMAIL}>`,
      to: order.user.email,
      subject: `Order Confirmation ${order.id}`,
      react: <PurchaseReceiptEmail order={order} />,
    });
    if (error) console.error("Failed to send receipt email:", error.message);
  } catch (err) {
    // An email problem must never break marking an order as paid
    console.error("Failed to send receipt email:", err);
  }
};
