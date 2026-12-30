"use client";

export default function PrintButton() {
  return (
    <button className="btn sm" onClick={() => window.print()}>
      In trang này
    </button>
  );
}
