/* eslint-disable @next/next/no-img-element */
export function MessagesAppIcon({ size = 32 }: { size?: number }) {
  return (
    <img
      src="/icons/os-messages.png"
      alt=""
      width={size}
      height={size}
      draggable={false}
      style={{ width: size, height: size, flexShrink: 0, display: 'block' }}
    />
  )
}
