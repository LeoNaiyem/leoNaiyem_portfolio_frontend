"use client";

import { HiOutlinePrinter } from "react-icons/hi";

/** Opens the browser's print dialog, where "Save as PDF" makes a PDF of the page. */
export default function PrintButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.print()} data-track="Resume" data-track-from="resume-print" className={className}>
      <HiOutlinePrinter aria-hidden className="size-4" /> Print / save as PDF
    </button>
  );
}
