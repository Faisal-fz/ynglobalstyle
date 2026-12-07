"use client";

import { Download } from "lucide-react";

// Opens the browser's print dialog, where the customer can choose
// "Save as PDF" to download the invoice.
const PrintButton = () => (
  <button
    type="button"
    onClick={() => window.print()}
    className="inline-flex items-center gap-2 rounded-md bg-black px-4 py-2 text-sm text-white"
  >
    <Download className="w-4 h-4" /> Download / Print Invoice
  </button>
);

export default PrintButton;
