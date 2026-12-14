// Placeholder artwork until a real Claude icon is dropped in.

const RAYS = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]

export function ClaudeMark({ size = 24, color = '#d97757' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="-12 -12 24 24" aria-hidden style={{ flexShrink: 0, display: 'block' }}>
      {RAYS.map((deg, i) => (
        <rect
          key={deg}
          x={-0.9} y={i % 2 === 0 ? -10.5 : -8} width={1.8} height={i % 2 === 0 ? 7.2 : 5.2} rx={0.9}
          fill={color}
          transform={`rotate(${deg})`}
        />
      ))}
    </svg>
  )
}

// App-icon tile, same footprint as the other taskbar icons.
export function ClaudeAppIcon({ size = 32 }: { size?: number }) {
  return (
    <div
      style={{
        width: size, height: size, borderRadius: size * 0.24, flexShrink: 0,
        background: 'linear-gradient(180deg, #e8896a 0%, #d97757 55%, #c4623f 100%)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.4), 0 2px 5px rgba(0,0,0,0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <ClaudeMark size={size * 0.68} color="#fff8f2" />
    </div>
  )
}
