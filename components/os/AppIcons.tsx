/* eslint-disable @next/next/no-img-element */

type IconProps = { size?: number }

function img(name: string) {
  return function AppIcon({ size = 32 }: IconProps) {
    return (
      <img
        src={`/icons/${name}.png`}
        alt=""
        width={size}
        height={size}
        draggable={false}
        style={{ width: size, height: size, flexShrink: 0, display: 'block', objectFit: 'contain' }}
      />
    )
  }
}

// Apps that already had curved-square icons keep them.
export const IconUser = img('contacts')
export const IconFolder = img('photos')
export const IconEnvelope = img('mail')
export const IconResume = img('books')
export const IconNotepad = img('notes')
export const IconMusicPlayer = img('spotify')

// Apps that had flat icons get the new glossy set.
export const IconLaptop = img('os-toolbox')
export const IconGradCap = img('os-briefcase')
export const IconReadme = img('os-readme')
export const IconRecycleBin = img('os-recyclebin')
export const IconPaint = img('os-paint')
export const IconMine = img('os-minesweeper')
export const IconCmdPrompt = img('os-terminal')
export const IconIE = img('os-tools')
export const IconMyComputer = img('os-settings')
