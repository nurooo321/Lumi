
import type { Mascot } from '../../domain/types'

interface MascotStageProps {
  mascot: Mascot
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZES = {
  sm: 120,
  md: 200,
  lg: 280,
}

const COLORS: Record<string, { main: string; shade: string; light: string }> = {
  'hoodie-pink': { main: '#F29BB5', shade: '#D87596', light: '#FFC4D5' },
  'tee-mint': { main: '#A9DCCB', shade: '#72B9A2', light: '#D5F2E7' },
  'overall-lilac': { main: '#BDA7E8', shade: '#9279C5', light: '#E1D5FA' },
  'dress-rose': { main: '#F4AFC3', shade: '#D77E9D', light: '#FFE0E9' },
  'sweater-sky': { main: '#9CC8ED', shade: '#669BCB', light: '#D8ECFF' },
  'hoodie-blue': { main: '#82B8E8', shade: '#5689BD', light: '#C5E1FA' },
}

function Outfit({ type }: { type: string }) {
  const c = COLORS[type]
  if (!c) return null

  const dress = type === 'dress-rose'

  return (
    <svg viewBox="0 0 1254 1254" className="absolute inset-0 h-full w-full pointer-events-none" aria-hidden="true">
      <g stroke="#421C1B" strokeWidth="10" strokeLinejoin="round" strokeLinecap="round">
        <path
          d="M505 765 Q625 795 750 765 L790 970 Q785 1040 750 1060 L500 1060 Q465 1040 460 970 Z"
          fill={c.main}
        />
        <path d="M535 770 Q625 830 715 770" fill="none" stroke={c.shade} strokeWidth="15" />

        {(type === 'hoodie-pink' || type === 'hoodie-blue') && (
          <>
            <path d="M545 780 Q625 850 705 780 Q690 850 625 865 Q560 850 545 780Z" fill={c.light} />
            <path d="M595 850 L595 910 M655 850 L655 910" fill="none" stroke="#FFF4EE" strokeWidth="12" />
          </>
        )}

        {type === 'overall-lilac' && (
          <>
            <path d="M535 770 L555 950 M715 770 L695 950" fill="none" stroke={c.light} strokeWidth="27" />
            <circle cx="535" cy="790" r="12" fill="#FFF1D8" />
            <circle cx="715" cy="790" r="12" fill="#FFF1D8" />
          </>
        )}

        {dress && (
          <>
            <path d="M470 890 Q625 950 780 890 L850 1040 Q625 1135 400 1040 Z" fill={c.main} />
            <path d="M415 1035 Q625 1110 835 1035" fill="none" stroke={c.light} strokeWidth="17" />
            <path d="M625 900 L580 875 L585 925 Z M625 900 L670 875 L665 925 Z" fill={c.light} />
            <circle cx="625" cy="900" r="13" fill="#FFF0F4" />
          </>
        )}

        {!dress && (
          <path d="M480 1025 Q625 1065 770 1025" fill="none" stroke={c.shade} strokeWidth="16" />
        )}
      </g>
    </svg>
  )
}

function Hat({ type }: { type: string }) {
  if (!type) return null

  return (
    <svg viewBox="0 0 1254 1254" className="absolute inset-0 h-full w-full pointer-events-none">
      {type === 'beanie' && (
        <>
          <path d="M390 365 Q390 120 627 120 Q864 120 864 365 Z" fill="#EFA6C2" stroke="#B96F91" strokeWidth="14" />
          <path d="M385 345 Q627 390 869 345 L869 405 Q627 450 385 405 Z" fill="#F7C4D7" stroke="#B96F91" strokeWidth="12" />
          <circle cx="627" cy="115" r="38" fill="#F7C4D7" />
        </>
      )}

      {type === 'sunhat' && (
        <>
          <path d="M300 340 Q627 270 954 340 L1030 390 Q627 455 224 390 Z" fill="#F2D18B" stroke="#B99A5E" strokeWidth="14" />
          <path d="M420 340 Q420 155 627 155 Q834 155 834 340 Z" fill="#F7DDA5" stroke="#B99A5E" strokeWidth="14" />
          <path d="M420 300 Q627 335 834 300" fill="none" stroke="#E58FAE" strokeWidth="30" />
        </>
      )}

      {type === 'crown' && (
        <>
          <path d="M390 350 L420 170 L535 280 L627 120 L719 280 L834 170 L864 350 Z" fill="#F5D36F" stroke="#C49B35" strokeWidth="16" strokeLinejoin="round" />
          <path d="M390 350 H864 V410 H390 Z" fill="#F5D36F" stroke="#C49B35" strokeWidth="14" />
          <circle cx="627" cy="365" r="25" fill="#E88FAF" />
        </>
      )}
    </svg>
  )
}

function Glasses({ type }: { type: string }) {
  if (!type) return null

  return (
    <svg viewBox="0 0 1254 1254" className="absolute inset-0 h-full w-full pointer-events-none">
      {type === 'round' && (
        <g fill="rgba(255,255,255,0.12)" stroke="#654B43" strokeWidth="12" strokeLinejoin="round">
          <circle cx="490" cy="490" r="105" />
          <circle cx="764" cy="490" r="105" />
          <path d="M595 485 Q627 465 659 485" fill="none" />
          <path d="M385 470 L330 445 M869 470 L924 445" fill="none" />
        </g>
      )}

      {type === 'cateye' && (
        <g fill="rgba(255,255,255,0.12)" stroke="#654B43" strokeWidth="12" strokeLinejoin="round">
          <path d="M365 465 Q465 405 575 465 Q565 575 470 585 Q380 575 365 465 Z" />
          <path d="M679 465 Q789 405 889 465 Q874 575 784 585 Q689 575 679 465 Z" />
          <path d="M575 475 Q627 450 679 475" fill="none" />
          <path d="M365 465 L320 405 M889 465 L934 405" fill="none" />
        </g>
      )}
    </svg>
  )
}

function Bag({ type }: { type: string }) {
  if (!type) return null

  return (
    <svg viewBox="0 0 1254 1254" className="absolute inset-0 h-full w-full pointer-events-none">
      {type === 'tote' && (
        <g transform="translate(0 100)" stroke="#765044" strokeWidth="13" strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M825 790 L825 700 Q825 610 900 610 Q975 610 975 700 L975 790"
            fill="none"
            strokeWidth="22"
          />
          <path
            d="M805 765 Q900 740 995 765 L1015 1010 Q900 1050 785 1010 Z"
            fill="#F2B7C9"
          />
          <path d="M825 835 L975 835" fill="none" stroke="#D77E9D" strokeWidth="9" />
          <path d="M900 875 L920 895 L900 915 L880 895 Z" fill="#FFF0F4" stroke="none" />
        </g>
      )}

      {type === 'backpack' && (
       <g transform="translate(0 100)" stroke="#654B43" strokeWidth="13" strokeLinejoin="round" strokeLinecap="round">
          <path
            d="M810 770 Q770 820 790 965 M990 770 Q1030 820 1010 965"
            fill="none"
            strokeWidth="25"
          />
          <path
            d="M810 755 Q810 620 900 620 Q990 620 990 755 L1020 990 Q900 1040 780 990 Z"
            fill="#9CC8ED"
          />
          <path
            d="M835 835 Q900 810 965 835 L980 960 Q900 990 820 960 Z"
            fill="#D8ECFF"
          />
          <path d="M860 750 Q900 700 940 750" fill="none" stroke="#669BCB" strokeWidth="12" />
          <circle cx="900" cy="890" r="13" fill="#669BCB" />
        </g>
      )}
    </svg>
  )
}

export function MascotStage({
  mascot,
  size = 'md',
  className = '',
}: MascotStageProps) {
  const px = SIZES[size]
  const gender = mascot.gender === 'boy' ? 'boy' : 'girl'

  const baseImage =
    gender === 'boy'
      ? '/mascot/base/boy-base.png'
      : '/mascot/base/girl-base.png'

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center ${className}`}
      style={{ width: px, height: px }}
    >
      <img
        src={baseImage}
        alt="Lumi karakteri"
        className="absolute inset-0 h-full w-full object-contain"
        draggable={false}
      />

      <Outfit type={mascot.outfit.top} />

      {gender === 'boy' && <Hat type={mascot.outfit.hat} />}

      <Glasses type={mascot.outfit.glasses} />

      {gender === 'girl' && mascot.outfit.hair && (
        <img
          src={`/mascot/accessories/girl/${mascot.outfit.hair}.png`}
          alt=""
          className="absolute inset-0 h-full w-full object-contain pointer-events-none"
          draggable={false}
        />
      )}

      <Bag type={mascot.outfit.bag} />
    </div>
  )
}
