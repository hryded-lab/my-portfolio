/* eslint-disable @next/next/no-img-element */

export function ClaudeMark({ size = 24 }: { size?: number }) {
  return (
    <img
      src="/icons/claude-spark.png"
      alt=""
      width={size}
      height={size}
      draggable={false}
      style={{ width: size, height: size, flexShrink: 0, display: 'block' }}
    />
  )
}

export function ClaudeAppIcon({ size = 32 }: { size?: number }) {
  return (
    <img
      src="/icons/claude.png"
      alt=""
      width={size}
      height={size}
      draggable={false}
      style={{ width: size, height: size, flexShrink: 0, display: 'block' }}
    />
  )
}
