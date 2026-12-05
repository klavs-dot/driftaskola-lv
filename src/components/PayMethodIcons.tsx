// Small payment-method marks shown inside pay buttons (Apple Pay, Google Pay,
// Visa, Mastercard) — inline SVG, no external assets.
export default function PayMethodIcons() {
  const chip = 'inline-flex items-center justify-center h-6 px-1.5 rounded bg-white';
  return (
    <span className="inline-flex items-center gap-1.5" aria-hidden="true">
      {/* Apple Pay */}
      <span className={chip}>
        <svg viewBox="0 0 384 512" className="h-3.5 w-auto" fill="#000">
          <path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.7-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
        </svg>
        <span className="text-black text-[11px] font-semibold ml-0.5">Pay</span>
      </span>
      {/* Google Pay */}
      <span className={chip}>
        <svg viewBox="0 0 18 18" className="h-3.5 w-auto">
          <path fill="#4285F4" d="M17.64 9.2c0-.638-.057-1.252-.163-1.841H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" />
          <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9 18z" />
          <path fill="#FBBC05" d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z" />
          <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
        </svg>
        <span className="text-black text-[11px] font-semibold ml-0.5">Pay</span>
      </span>
      {/* Visa */}
      <span className={chip}>
        <span className="text-[#1A1F71] text-[11px] font-black italic tracking-tight">VISA</span>
      </span>
      {/* Mastercard */}
      <span className={chip}>
        <svg viewBox="0 0 24 15" className="h-3.5 w-auto">
          <circle cx="9" cy="7.5" r="7" fill="#EB001B" />
          <circle cx="15" cy="7.5" r="7" fill="#F79E1B" fillOpacity="0.9" />
        </svg>
      </span>
    </span>
  );
}
