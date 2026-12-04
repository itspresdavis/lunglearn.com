"use client";
export function PrintButton({
  label = "Print this guide",
}: {
  label?: string;
}) {
  return (
    <button
      type="button"
      className="btn-quiet no-print"
      onClick={() => window.print()}
    >
      {label}
    </button>
  );
}
