"use client";

export function PrintButton() {
  return <button type="button" className="btn no-print" onClick={() => print()}>Print or save as PDF</button>;
}
