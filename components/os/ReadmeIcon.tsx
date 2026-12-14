// Desktop icon for read.md: a paper sheet with a folded corner.
export function IconReadme({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden style={{ flexShrink: 0, display: 'block', filter: 'drop-shadow(0 2px 3px rgba(0,0,0,0.5))' }}>
      <path d="M9 3h16l8 8v26H9z" fill="#f7f7f2" stroke="#b9b9b0" strokeWidth="1" />
      <path d="M25 3v8h8z" fill="#dcdcd2" stroke="#b9b9b0" strokeWidth="1" />
      <rect x="13" y="16" width="14" height="2" rx="1" fill="#9aa3ad" />
      <rect x="13" y="21" width="16" height="2" rx="1" fill="#9aa3ad" />
      <rect x="13" y="26" width="10" height="2" rx="1" fill="#9aa3ad" />
      <rect x="4" y="27" width="20" height="10" rx="2.5" fill="#2f6fe0" />
      <text x="14" y="35" textAnchor="middle" fontSize="8" fontWeight="700" fill="#fff" fontFamily="Arial, sans-serif">MD</text>
    </svg>
  )
}
