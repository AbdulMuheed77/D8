"use client";

export function ReceiptPrintButton() {
  return <button type="button" className="payment-receipt-print" onClick={() => window.print()}>Print receipt</button>;
}
