"use client";
export function PrintButton() {
  return (
    <button
      type="button"
      className="btn-quiet no-print"
      onClick={() => window.print()}
    >
      Print this guide
    </button>
  );
}
