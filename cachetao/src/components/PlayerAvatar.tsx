interface Props {
  name: string
  color: string
  size?: number
  dimmed?: boolean
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function PlayerAvatar({ name, color, size = 48, dimmed }: Props) {
  return (
    <div
      className="relative grid shrink-0 place-items-center rounded-full font-extrabold text-white shadow-inner ring-2 ring-white/20"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 30% 25%, ${color}, ${color}cc 60%, ${color}99)`,
        fontSize: size * 0.38,
        filter: dimmed ? 'grayscale(0.9) brightness(0.6)' : undefined,
      }}
      aria-hidden
    >
      {initials(name)}
    </div>
  )
}
