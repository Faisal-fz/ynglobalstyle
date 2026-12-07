// Helpers for UPI (Unified Payments Interface) payments.
//
// Flow used by this store (no payment gateway required):
//   1. Customer places an order and sees a UPI QR code / "Pay with UPI app" link
//      pre-filled with your UPI ID, the exact amount and the order reference.
//   2. Customer pays from any UPI app and enters the 12-digit UTR / UPI
//      reference number shown in their app.
//   3. Admin checks the UTR against the bank / UPI app statement and clicks
//      "Verify & Mark As Paid".

export const UPI_PAYMENT_STATUS = {
  PENDING_VERIFICATION: "PENDING_VERIFICATION",
  VERIFIED: "VERIFIED",
} as const;

// UTR / UPI reference numbers are 12 digits.
export const UTR_REGEX = /^\d{12}$/;

// UPI IDs look like "name@bank" (e.g. "ynglobalstyle@okhdfcbank").
export const UPI_ID_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9.-]{1,63}$/;

export function isValidUpiId(upiId: string): boolean {
  return UPI_ID_REGEX.test(upiId);
}

// Short, human-readable reference for an order, used in the UPI note so the
// payment can be matched to the order in your bank statement.
export function upiOrderReference(orderId: string): string {
  return `Order ${orderId.replace(/-/g, "").slice(-8).toUpperCase()}`;
}

// Builds a standard UPI deep link (NPCI "upi://pay" format). Scanning it as a
// QR code or tapping it on a phone opens any UPI app with everything pre-filled.
export function buildUpiLink({
  upiId,
  payeeName,
  amount,
  orderId,
}: {
  upiId: string;
  payeeName: string;
  amount: number | string;
  orderId: string;
}): string {
  const amountNumber = Number(amount);
  if (!isValidUpiId(upiId)) throw new Error("Invalid UPI ID");
  if (!Number.isFinite(amountNumber) || amountNumber <= 0)
    throw new Error("Invalid amount");

  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    am: amountNumber.toFixed(2),
    cu: "INR",
    tn: upiOrderReference(orderId),
  });
  // URLSearchParams encodes spaces as "+"; some UPI apps expect "%20".
  return `upi://pay?${params.toString().replace(/\+/g, "%20")}`;
}
