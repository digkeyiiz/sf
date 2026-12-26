/** A lifebuoy with a keyhole: the way out of the zone. */
export function Mark({ size = 40 }: { size?: number }) {
  return (
    <svg className="lg-m" width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="23" fill="none" stroke="#f8efd9" strokeWidth="13" />
      {[45, 135, 225, 315].map((a) => <path key={a} transform={`rotate(${a} 32 32)`} d="M24.500 3.700A29.500 29.500 0 0 1 39.500 3.700L36.200 16.200A16.500 16.500 0 0 0 27.800 16.200Z" fill="#cf4630" />)}
      <circle cx="32" cy="32" r="29.500" fill="none" stroke="#0b2327" strokeOpacity=".5" strokeWidth="1.200" />
      <circle cx="32" cy="32" r="16.500" fill="#0e3036" />
      <path d="M32 21.500a6.200 6.200 0 0 1 3.300 11.500l2.500 8.800H26.200l2.500-8.800A6.200 6.200 0 0 1 32 21.500z" fill="#f4b833" />
    </svg>
  );
}
export function Logo({ big = false }: { big?: boolean }) {
  return (
    <span className={`lg ${big ? 'big' : ''}`} role="img" aria-label="War Lock Zone Survivors">
      <Mark size={big ? 104 : 44} />
      <span className="lg-t" aria-hidden><b>War Lock <i>Zone</i></b><em>Survivors</em></span>
    </span>
  );
}
