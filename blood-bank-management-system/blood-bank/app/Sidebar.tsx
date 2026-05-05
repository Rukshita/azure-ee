'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const NAV = [
  { href: '/dashboard',  icon: '⬡',  label: 'Dashboard'  },
  { href: '/donors',     icon: '🩸',  label: 'Donors'     },
  { href: '/inventory',  icon: '🗃️',  label: 'Inventory'  },
  { href: '/requests',   icon: '📋',  label: 'Requests'   },
  { href: '/analytics',  icon: '📊',  label: 'Analytics'  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    localStorage.removeItem('bb_user');
    router.push('/login');
  }

  const user = typeof window !== 'undefined'
    ? JSON.parse(localStorage.getItem('bb_user') ?? '{}')
    : {};

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>🩸 BloodBank</h1>
        <span>Management System</span>
      </div>

      <nav className="sidebar-nav">
        {NAV.map(n => (
          <Link
            key={n.href}
            href={n.href}
            className={`nav-item ${pathname.startsWith(n.href) ? 'active' : ''}`}
          >
            <span className="nav-icon">{n.icon}</span>
            {n.label}
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-badge" style={{ marginBottom: 12 }}>
          <div className="user-avatar">{user.name?.[0] ?? 'A'}</div>
          <div>
            <div style={{ fontSize: 13, color: 'var(--text)', fontWeight: 600 }}>{user.name ?? 'Admin'}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'capitalize' }}>{user.role ?? 'admin'}</div>
          </div>
        </div>
        <button className="btn btn-ghost" style={{ width: '100%', justifyContent: 'center' }} onClick={handleLogout}>
          ← Logout
        </button>
      </div>
    </aside>
  );
}
