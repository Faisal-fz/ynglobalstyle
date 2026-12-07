import { Card, CardContent } from "@/components/ui/card";
import { IndianRupee, Headset, ShoppingBag, WalletCards } from "lucide-react";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

const IconBoxes = () => {
  return (
    <div>
      <Card>
        <CardContent className="grid gap-4 md:grid-cols-4 p-4 ">
          <div className="space-y-2">
            <ShoppingBag />
            <div className="text-sm font-bold">Free Shipping</div>
            <div className="text-sm text-muted-foreground">
              Free shipping on orders above{" "}
              {formatCurrency(FREE_SHIPPING_THRESHOLD).replace(".00", "")}
            </div>
          </div>
          <div className="space-y-2">
            <IndianRupee />
            <div className="text-sm font-bold">Easy Returns</div>
            <div className="text-sm text-muted-foreground">
              Within 30 days for an exchange
            </div>
          </div>
          <div className="space-y-2">
            <WalletCards />
            <div className="text-sm font-bold">Pay with UPI</div>
            <div className="text-sm text-muted-foreground">
              Google Pay, PhonePe, Paytm, BHIM or any UPI app
            </div>
          </div>
          <div className="space-y-2">
            <Headset />
            <div className="text-sm font-bold">Customer Support</div>
            <div className="text-sm text-muted-foreground">
              We&apos;re here to help with your orders
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
export default IconBoxes;
