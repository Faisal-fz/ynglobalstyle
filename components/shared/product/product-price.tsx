import { cn } from "@/lib/utils";
import { CURRENCY_SYMBOL, LOCALE } from "@/lib/constants";

const ProductPrice = ({
  value,
  className,
}: {
  value: number;
  className?: string;
}) => {
  // Ensures two decimal places
  const stringValue = value.toFixed(2);
  // Split into integer and decimal parts
  const [intValue, floatValue] = stringValue.split(".");

  return (
    <p className={cn("text-2xl", className)}>
      <span className="text-xs align-super">{CURRENCY_SYMBOL}</span>
      {Number(intValue).toLocaleString(LOCALE)}
      <span className="text-xs align-super">.{floatValue}</span>
    </p>
  );
};

export default ProductPrice;
