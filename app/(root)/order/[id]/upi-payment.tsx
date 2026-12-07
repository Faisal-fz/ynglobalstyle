"use client";

import { useState, useTransition } from "react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import { CheckCircle2, Loader, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { submitUpiPayment } from "@/lib/actions/order.actions";
import { formatCurrency } from "@/lib/utils";
import { UTR_REGEX } from "@/lib/upi";

const UpiPayment = ({
  orderId,
  amount,
  upiId,
  payeeName,
  upiLink,
  submittedUtr,
}: {
  orderId: string;
  amount: string;
  upiId: string;
  payeeName: string;
  upiLink: string | null;
  submittedUtr: string | null;
}) => {
  const [utr, setUtr] = useState("");
  const [isPending, startTransition] = useTransition();

  if (!upiLink) {
    return (
      <p className="text-sm text-destructive">
        UPI payments are not set up yet. Please contact us to complete your
        payment.
      </p>
    );
  }

  // Customer has already submitted a UTR: waiting for the store to verify it
  if (submittedUtr) {
    return (
      <div className="space-y-2 rounded-md border border-green-600/40 bg-green-50 p-3 text-sm dark:bg-green-950/30">
        <p className="flex items-center gap-2 font-semibold text-green-700 dark:text-green-400">
          <CheckCircle2 className="w-4 h-4" /> Payment details received
        </p>
        <p className="text-muted-foreground">
          UPI Ref No: <span className="font-mono">{submittedUtr}</span>
        </p>
        <p className="text-muted-foreground">
          We are verifying your payment. Once confirmed, your order will be
          marked as paid, you&apos;ll get a receipt by email, and you can
          download your invoice from this page.
        </p>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!UTR_REGEX.test(utr.trim())) {
      toast.error("Enter the 12-digit UTR / UPI reference number");
      return;
    }
    startTransition(async () => {
      const res = await submitUpiPayment({ orderId, utr: utr.trim() });
      if (!res.success) {
        toast.error(res.message);
        return;
      }
      toast.success(res.message, { duration: 6000 });
    });
  };

  return (
    <div className="space-y-4 rounded-md border p-3">
      <div className="text-center space-y-1">
        <p className="font-semibold">
          Step 1: Pay {formatCurrency(amount)} via UPI
        </p>
        <p className="text-xs text-muted-foreground">
          Scan with Google Pay, PhonePe, Paytm, BHIM or any UPI app
        </p>
      </div>

      <div className="flex justify-center">
        <div className="rounded-md bg-white p-2">
          <QRCodeSVG value={upiLink} size={180} />
        </div>
      </div>

      {/* On phones, this opens the installed UPI app directly */}
      <Button asChild variant="outline" className="w-full md:hidden">
        <a href={upiLink}>
          <Smartphone className="w-4 h-4" /> Pay with UPI app
        </a>
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        UPI ID: <span className="font-mono">{upiId}</span> ({payeeName})
      </p>

      <form onSubmit={handleSubmit} className="space-y-2">
        <Label htmlFor="utr">
          Step 2: After paying, enter the 12-digit UPI Ref No.
        </Label>
        <p className="text-xs text-muted-foreground">
          This lets us match your payment to your order. Find it in your UPI
          app&apos;s payment details:{" "}
          <strong>Google Pay</strong> &ldquo;UPI transaction ID&rdquo;,{" "}
          <strong>PhonePe</strong> &ldquo;UTR&rdquo;,{" "}
          <strong>Paytm</strong> &ldquo;UPI Ref No&rdquo;.
        </p>
        <Input
          id="utr"
          inputMode="numeric"
          maxLength={12}
          placeholder="12-digit number, e.g. 412345678901"
          value={utr}
          onChange={(e) => setUtr(e.target.value.replace(/\D/g, ""))}
        />
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending && <Loader className="w-4 h-4 animate-spin" />}
          I have paid
        </Button>
      </form>
    </div>
  );
};

export default UpiPayment;
