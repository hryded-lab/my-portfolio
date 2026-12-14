// Placeholder artwork until a real Messages icon is dropped in.
export function MessagesAppIcon({ size = 32 }: { size?: number }) {
  return (
    <div
      style={{
        width: size, height: size, borderRadius: size * 0.24, flexShrink: 0,
        background: 'linear-gradient(180deg, #6fe07a 0%, #2fc24a 55%, #1f9e38 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.45), 0 2px 5px rgba(0,0,0,0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" aria-hidden>
        <path d="M12 3.5c-5 0-9 3.3-9 7.4 0 2.3 1.2 4.3 3.2 5.7L5.4 21l4.2-2.3c.8.2 1.6.3 2.4.3 5 0 9-3.3 9-7.4S17 3.5 12 3.5z" fill="#fff" />
      </svg>
    </div>
  )
}
