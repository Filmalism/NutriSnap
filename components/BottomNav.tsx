'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { TEXT } from '@/constants/text.th'

interface NavIconProps {
  active: boolean
}

function HomeIcon({ active }: NavIconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 12L12 3L21 12V20C21 20.5523 20.5523 21 20 21H15V16H9V21H4C3.44772 21 3 20.5523 3 20V12Z"
        stroke={active ? '#1D9E75' : '#B4B2A9'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={active ? '#E8F8F2' : 'none'}
      />
    </svg>
  )
}

function CameraIcon({ active }: NavIconProps) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M23 19C23 20.1046 22.1046 21 21 21H3C1.89543 21 1 20.1046 1 19V8C1 6.89543 1.89543 6 3 6H7L9 3H15L17 6H21C22.1046 6 23 6.89543 23 8V19Z"
        stroke={active ? '#1D9E75' : '#B4B2A9'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={active ? '#E8F8F2' : 'none'}
      />
      <circle cx="12" cy="13" r="4" stroke={active ? '#1D9E75' : '#B4B2A9'} strokeWidth="2" />
    </svg>
  )
}

function ChartIcon({ active }: NavIconProps) {
  const color = active ? '#1D9E75' : '#B4B2A9'
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3"  y="12" width="4" height="9" rx="1" fill={color} />
      <rect x="10" y="7"  width="4" height="14" rx="1" fill={color} />
      <rect x="17" y="3"  width="4" height="18" rx="1" fill={color} />
    </svg>
  )
}

function TargetIcon({ active }: NavIconProps) {
  const color = active ? '#1D9E75' : '#B4B2A9'
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" />
      <circle cx="12" cy="12" r="6"  stroke={color} strokeWidth="2" />
      <circle cx="12" cy="12" r="2"  fill={color} />
    </svg>
  )
}

const NAV_ITEMS = [
  { href: '/dashboard', label: TEXT.navHome,    Icon: HomeIcon },
  { href: '/scan',      label: TEXT.navScan,    Icon: CameraIcon },
  { href: '/summary',  label: TEXT.navSummary, Icon: ChartIcon },
  { href: '/goals',    label: TEXT.navGoals,   Icon: TargetIcon },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-[#E8E6E0] pb-safe"
      aria-label="การนำทางหลัก"
    >
      <div className="flex items-center justify-around h-[60px] max-w-lg mx-auto px-4">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className="flex flex-col items-center justify-center min-w-[44px] min-h-[44px] gap-0.5 no-underline"
            >
              <Icon active={active} />
              <span
                className="text-[10px] font-medium leading-none"
                style={{ color: active ? '#1D9E75' : '#B4B2A9' }}
              >
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
