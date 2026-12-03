"use client";

export function PrintOutlines() {
  return (
    <button
      type="button"
      className="btn no-print"
      onClick={() => window.print()}
    >
      Print teaching outlines
    </button>
  );
}
