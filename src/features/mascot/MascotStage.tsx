import type { Mascot } from '../../domain/types'
import { BODY_COLORS, EAR_INNER } from './catalog'

interface MascotStageProps {
  mascot: Mascot
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZES = { sm: 120, md: 200, lg: 280 }

export function MascotStage({ mascot, size = 'md', className }: MascotStageProps) {
  const px = SIZES[size]
  const { species, outfit } = mascot
  const body = BODY_COLORS[species]
  const inner = EAR_INNER[species]

  return (
    <svg
      viewBox="0 0 200 240"
      width={px}
      height={px * 1.2}
      className={className}
      role="img"
      aria-label="Lumi karakteri"
    >
      <ellipse cx="100" cy="214" rx="42" ry="10" fill="#EADFD4" opacity="0.9" />

      {species === 'cat' ? (
        <path d="M148 150 C175 155 168 200 150 198 C142 197 140 186 144 170" fill={body} />
      ) : null}

      {species === 'cat' && (
        <>
          <path d="M52 70 L40 22 L82 52 Z" fill={body} />
          <path d="M148 70 L160 22 L118 52 Z" fill={body} />
          <path d="M54 62 L46 32 L76 54 Z" fill={inner} opacity="0.7" />
          <path d="M146 62 L154 32 L124 54 Z" fill={inner} opacity="0.7" />
        </>
      )}
      {species === 'rabbit' && (
        <>
          <path d="M70 70 C62 8 88 4 90 68" fill={body} />
          <path d="M130 70 C138 8 112 4 110 68" fill={body} />
          <path d="M72 62 C68 22 84 18 86 64" fill={inner} opacity="0.8" />
          <path d="M128 62 C132 22 116 18 114 64" fill={inner} opacity="0.8" />
        </>
      )}
      {species === 'bear' && (
        <>
          <circle cx="58" cy="58" r="18" fill={body} />
          <circle cx="142" cy="58" r="18" fill={body} />
          <circle cx="58" cy="58" r="10" fill={inner} opacity="0.55" />
          <circle cx="142" cy="58" r="10" fill={inner} opacity="0.55" />
        </>
      )}

      <ellipse cx="100" cy="148" rx="54" ry="58" fill={body} />
      <circle cx="100" cy="82" r="48" fill={body} />

      <TopLayer id={outfit.top} />

      <ellipse cx="82" cy="92" rx="8" ry="5" fill="#F4C4D0" opacity="0.9" />
      <ellipse cx="118" cy="92" rx="8" ry="5" fill="#F4C4D0" opacity="0.9" />
      <circle cx="84" cy="82" r="4.2" fill="#4A3F4A" />
      <circle cx="116" cy="82" r="4.2" fill="#4A3F4A" />
      <circle cx="85.4" cy="80.6" r="1.3" fill="#FFFCFA" />
      <circle cx="117.4" cy="80.6" r="1.3" fill="#FFFCFA" />
      <ellipse cx="100" cy="96" rx="4.5" ry="3" fill="#E891A8" />
      <path d="M92 104 Q100 110 108 104" fill="none" stroke="#4A3F4A" strokeWidth="1.6" strokeLinecap="round" />

      <BagLayer id={outfit.bag} />
      <GlassesLayer id={outfit.glasses} />
      <HairLayer id={outfit.hair} hat={outfit.hat} />
      <HatLayer id={outfit.hat} />
    </svg>
  )
}

function TopLayer({ id }: { id: string }) {
  if (id === 'hoodie-pink') {
    return (
      <>
        <path d="M56 128 C56 112 76 118 100 118 C124 118 144 112 144 128 L140 188 C140 198 120 204 100 204 C80 204 60 198 60 188 Z" fill="#E8A0B4" />
        <path d="M88 118 L100 138 L112 118" fill="#F4C4D0" />
        <path d="M70 128 C62 150 66 168 72 168" fill="none" stroke="#F7E6EE" strokeWidth="3" strokeLinecap="round" />
      </>
    )
  }
  if (id === 'tee-mint') {
    return (
      <path d="M62 126 C70 118 84 122 100 122 C116 122 130 118 138 126 L134 176 C130 184 112 186 100 186 C88 186 70 184 66 176 Z" fill="#C8E6D4" />
    )
  }
  if (id === 'overall-lilac') {
    return (
      <>
        <path d="M68 148 L70 190 C78 200 122 200 130 190 L132 148 Z" fill="#D5C6EA" />
        <path d="M78 122 L78 152" stroke="#D5C6EA" strokeWidth="8" strokeLinecap="round" />
        <path d="M122 122 L122 152" stroke="#D5C6EA" strokeWidth="8" strokeLinecap="round" />
        <circle cx="100" cy="158" r="4" fill="#FBF7F2" />
      </>
    )
  }
  if (id === 'dress-rose') {
    return (
      <path d="M72 128 C84 122 116 122 128 128 L146 196 C120 186 80 186 54 196 Z" fill="#E891A8" />
    )
  }
  if (id === 'sweater-sky') {
    return (
      <>
        <path d="M54 130 C58 116 78 122 100 122 C122 122 142 116 146 130 L142 182 C130 192 70 192 58 182 Z" fill="#C5DDF0" />
        <path d="M70 146 H130" stroke="#FFFCFA" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      </>
    )
  }
  return null
}

function HatLayer({ id }: { id: string }) {
  if (id === 'beanie') {
    return (
      <>
        <path d="M58 70 C62 34 138 34 142 70 Z" fill="#C5DDF0" />
        <ellipse cx="100" cy="70" rx="44" ry="8" fill="#A9C9E0" />
        <circle cx="100" cy="32" r="8" fill="#F4C4D0" />
      </>
    )
  }
  if (id === 'sunhat') {
    return (
      <>
        <ellipse cx="100" cy="58" rx="62" ry="10" fill="#F3D9A4" />
        <path d="M70 56 C76 28 124 28 130 56 Z" fill="#E8C4B8" />
      </>
    )
  }
  if (id === 'crown') {
    return (
      <path d="M64 58 L76 38 L90 54 L100 32 L110 54 L124 38 L136 58 Z" fill="#F3D9A4" stroke="#E8C07A" strokeWidth="2" />
    )
  }
  return null
}

function HairLayer({ id, hat }: { id: string; hat: string }) {
  if (id === 'bow') {
    return (
      <g transform={hat ? 'translate(28 18)' : 'translate(34 8)'}>
        <ellipse cx="0" cy="0" rx="12" ry="9" fill="#E891A8" />
        <ellipse cx="22" cy="0" rx="12" ry="9" fill="#E891A8" />
        <circle cx="11" cy="0" r="5" fill="#F4C4D0" />
      </g>
    )
  }
  if (id === 'flower') {
    return (
      <g transform={hat ? 'translate(148 62)' : 'translate(146 48)'}>
        <circle cx="0" cy="-8" r="7" fill="#F4C4D0" />
        <circle cx="7" cy="4" r="7" fill="#D5C6EA" />
        <circle cx="-7" cy="4" r="7" fill="#C8E6D4" />
        <circle cx="0" cy="0" r="4" fill="#F3D9A4" />
      </g>
    )
  }
  if (id === 'clips') {
    return (
      <>
        <rect x="58" y={hat ? 66 : 52} width="14" height="6" rx="3" fill="#C5DDF0" transform="rotate(-24 65 55)" />
        <rect x="128" y={hat ? 66 : 52} width="14" height="6" rx="3" fill="#D5C6EA" transform="rotate(24 135 55)" />
      </>
    )
  }
  return null
}

function GlassesLayer({ id }: { id: string }) {
  if (id === 'round') {
    return (
      <>
        <circle cx="84" cy="82" r="12" fill="none" stroke="#4A3F4A" strokeWidth="3" />
        <circle cx="116" cy="82" r="12" fill="none" stroke="#4A3F4A" strokeWidth="3" />
        <path d="M96 82 H104" stroke="#4A3F4A" strokeWidth="3" />
      </>
    )
  }
  if (id === 'cateye') {
    return (
      <>
        <path d="M70 78 Q84 70 96 82 Q84 92 70 84 Z" fill="none" stroke="#4A3F4A" strokeWidth="2.6" />
        <path d="M104 82 Q116 70 130 78 Q130 84 116 92 Q104 88 104 82 Z" fill="none" stroke="#4A3F4A" strokeWidth="2.6" />
        <path d="M96 82 H104" stroke="#4A3F4A" strokeWidth="2.4" />
      </>
    )
  }
  return null
}

function BagLayer({ id }: { id: string }) {
  if (id === 'tote') {
    return (
      <>
        <path d="M128 150 C150 148 158 170 148 186 C140 194 128 188 126 176 Z" fill="#E8C4B8" />
        <path d="M132 152 C142 138 154 146 150 160" fill="none" stroke="#D4A89A" strokeWidth="3" />
      </>
    )
  }
  if (id === 'backpack') {
    return (
      <path d="M78 150 C70 148 62 158 64 176 C68 190 92 192 96 178 C98 164 90 152 78 150 Z" fill="#C5DDF0" />
    )
  }
  return null
}
