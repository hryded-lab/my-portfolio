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

export const IconUser = img('journal')
export const IconFolder = img('folder')
export const IconLaptop = img('toolbox')
export const IconGradCap = img('briefcase')
export const IconEnvelope = img('envelope')
export const IconResume = img('resume')
export const IconNotepad = img('notepad')
export const IconReadme = img('readme')
export const IconRecycleBin = img('recyclebin')
export const IconPaint = img('paint')
export const IconMine = img('minesweeper')
export const IconCmdPrompt = img('terminal')
export const IconIE = img('tools')
export const IconMyComputer = img('settings')
export const IconMusicPlayer = img('spotify')
