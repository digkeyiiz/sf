/** A survival compass framing a karst island peak and beacon star: Silent Isle: Survivors (SIS). */
export function Mark({ size = 40 }: { size?: number }) {
  return (
    <svg className="lg-m" width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="24" fill="#0e3036" stroke="#f8efd9" strokeWidth="10" />
      {[0, 90, 180, 270].map((a) => (
        <path key={a} transform={`rotate(${a} 32 32)`} d="M27.5 3.5L36.5 3.5L35 13.5L29 13.5Z" fill="#cf4630" />
      ))}
      <circle cx="32" cy="32" r="29" fill="none" stroke="#0b2327" strokeOpacity=".55" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="18" fill="#0e3036" />
      <path d="M14 40Q23 36 32 39T50 38A18 18 0 0 1 14 40Z" fill="#247380" />
      <path d="M18 40L26 27L31 32L37 22L47 40Z" fill="#e5cf9c" />
      <path d="M26 27L31 32L29 40L18 40Z" fill="#f4b833" fillOpacity=".88" />
      <path d="M32 14L33.8 18.8L38.6 20.6L33.8 22.4L32 27.2L30.2 22.4L25.4 20.6L30.2 18.8Z" fill="#f4b833" />
    </svg>
  );
}
export function Logo({ big = false }: { big?: boolean }) {
  return (
    <span className={`lg ${big ? 'big' : ''}`} role="img" aria-label="Silent Isle: Survivors (SIS)">
      <Mark size={big ? 104 : 44} />
      <span className="lg-t" aria-hidden><b>Silent <i>Isle:</i></b><em>Survivors</em><small className="lg-tag">SIS</small></span>
    </span>
  );
}
