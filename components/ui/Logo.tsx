'use client'

interface LogoProps {
  size?: number
  showText?: boolean
  className?: string
}

export function Logo({ size = 32, showText = true, className = '' }: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <svg viewBox="0 0 100 110" width={size} height={Math.round(size * 1.1)} aria-hidden="true">
        <defs>
          <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B20D0" />
            <stop offset="100%" stopColor="#C020A0" />
          </linearGradient>
        </defs>
        <polygon points="8,4 92,4 78,18 22,18" fill="url(#logo-grad)" />
        <polygon points="14,21 50,21 32,50" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
        <polygon points="50,21 86,21 68,50" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="3" />
        <line x1="50" y1="50" x2="50" y2="106" stroke="url(#logo-grad)" strokeWidth="4" strokeLinecap="round" />
      </svg>
      {showText && (
        <div>
          <div className="text-[13px] font-black tracking-wide leading-none">
            THE<span className="gradient-text">TOUCH</span>
          </div>
          <div className="text-[8px] tracking-[2px] text-white/40 mt-0.5 uppercase">
            Brand Engagement Agency
          </div>
        </div>
      )}
    </div>
  )
}
