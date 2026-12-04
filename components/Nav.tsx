'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

type Item = { href: string; label: string; icon: React.ReactNode };

const iconProps = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

const ITEMS: Item[] = [
  {
    href: '/',
    label: 'ড্যাশবোর্ড',
    icon: (
      <svg {...iconProps}>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.8V20h14V9.8" />
        <path d="M9.5 20v-5.5h5V20" />
      </svg>
    ),
  },
  {
    href: '/meals',
    label: 'মিল',
    icon: (
      <svg {...iconProps}>
        <path d="M4 12h16a8 8 0 0 1-16 0Z" />
        <path d="M9 8c0-1.5 1-2 1-3M13 8c0-1.5 1-2 1-3" />
      </svg>
    ),
  },
  {
    href: '/bazar',
    label: 'বাজার',
    icon: (
      <svg {...iconProps}>
        <path d="M4 7h16l-1.5 12h-13L4 7Z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
    ),
  },
  {
    href: '/deposits',
    label: 'জমা',
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="6" width="18" height="12" rx="2.5" />
        <path d="M3 10h18" />
        <circle cx="17" cy="14" r="1.2" />
      </svg>
    ),
  },
  {
    href: '/settings',
    label: 'সেটিংস',
    icon: (
      <svg {...iconProps}>
        <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
        <circle cx="16" cy="7" r="2" />
        <circle cx="10" cy="17" r="2" />
      </svg>
    ),
  },
];

function useHref() {
  const search = useSearchParams();
  const month = search.get('m');
  return (href: string) => (month ? `${href}?m=${month}` : href);
}

export function TopNav() {
  const pathname = usePathname();
  const withMonth = useHref();

  return (
    <nav className="nav">
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={withMonth(item.href)}
          className={pathname === item.href ? 'active' : ''}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const withMonth = useHref();

  return (
    <nav className="bottom-nav">
      {ITEMS.map((item) => (
        <Link
          key={item.href}
          href={withMonth(item.href)}
          className={pathname === item.href ? 'active' : ''}
          style={{ display: 'grid', justifyItems: 'center', gap: 2 }}
        >
          {item.icon}
          <span style={{ fontSize: 11 }}>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
