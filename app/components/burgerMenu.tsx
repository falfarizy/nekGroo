'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const items = [
  {
    name: "home",
    href: "/"
  },
  {
    name: "grooming",
    href: "/appointment"
  },
  {
    name: "jastip",
    href: "/jastip"
  },
  {
    name: "kelola booking",
    href: "/cancel"
  }
]

export function FloatingMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={menuRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Buka menu navigasi"
        className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
          isOpen
            ? 'bg-[#DDEA9D] text-[#1D4734]'
            : 'bg-white/10 text-white hover:bg-white/20'
        }`}
        aria-expanded={isOpen}
      >
        <svg
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {isOpen ? (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          ) : (
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7h16M4 12h16M4 17h16" />
          )}
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 bottom-full z-50 mb-3 w-48 rounded-2xl border border-white/15 bg-[#1D4734]/95 p-2 shadow-2xl backdrop-blur-md">
          <ul className="space-y-1 font-dmsans">
            {items.map((item, index) => {
              const isActive = pathname === item.href

              return (
                <li key={`${item.name}-${index}`}>
                  <Link
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`block rounded-xl px-3.5 py-2 text-sm capitalize transition-colors ${
                      isActive
                        ? 'bg-[#DDEA9D] font-bold text-[#1D4734]'
                        : 'font-medium text-stone-100 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {item.name}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}