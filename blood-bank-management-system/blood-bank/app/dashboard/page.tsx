'use client';
import { useEffect, useState } from 'react';
import Sidebar from '../Sidebar';
import AuthGuard from '../AuthGuard';
import Link from 'next/link';

interface Stats {
  totalDonors: number;
  totalUnits: number;
  pendingRequests: number;
  fulfilledRequests: number;
  criticalRequests: number;
  totalRequests: number;
  bloodGroupCounts: Record<string, number>;
}

interface Request { id: string; patientName: string; bloodGroup: string; urgency: string; status: string; hospital: string; requestedAt: string; units: number; }
interface Donor   { id: string; name: string; bloodGroup: string; lastDonated: string; phone: string; }

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [requests, setRequests] = useState<Request[]>([]);
  const [donors, setDonors] = useState<Donor[]>([]);

  useEffect(() => {
    fetch('/api/analytics').then(r => r.json()).then(setStats);
    fetch('/api/requests').then(r => r.json()).then(d => setRequests(d.slice(0, 5)));
    fetch('/api/donors').then(r => r.json()).then(d => setDonors(d.slice(0, 5)));
  }, []);

  const maxUnits = stats ? Math.max(...Object.values(stats.bloodGroupCounts), 1) : 1;

  return (
    <AuthGuard>
      <div className="layout">
        <Sidebar />
        <div className="main">
          <div className="topbar">
            <span className="topbar-title">Dashboard</span>
            <div className="topbar-right">
              <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          </div>

          <div className="page-content">
            {/* Stats */}
            <div className="stats-grid">
              {[
                { label: 'Total Donors',    value: stats?.totalDonors      ?? '—', sub: 'Registered donors',         icon: '👤', href: '/donors'    },
                { label: 'Blood Units',     value: stats?.totalUnits       ?? '—', sub: 'Total units available',     icon: '🩸', href: '/inventory' },
                { label: 'Pending Requests',value: stats?.pendingRequests  ?? '—', sub: 'Awaiting fulfillment',      icon: '📋', href: '/requests'  },
                { label: 'Critical Cases',  value: stats?.criticalRequests ?? '—', sub: 'Requires urgent attention', icon: '🚨', href: '/requests'  },
              ].map(s => (
                <Link href={s.href} key={s.label} className="stat-card" style={{ textDecoration: 'none' }}>
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-sub">{s.sub}</div>
                  <div className="stat-icon">{s.icon}</div>
                </Link>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {/* Blood Inventory Overview */}
              <div className="card">
                <div className="section-header">
                  <div className="section-title">Blood Inventory</div>
                  <Link href="/inventory" className="btn btn-ghost btn-sm">View All</Link>
                </div>
                {stats ? (
                  <div className="inv-bar-wrap">
                    {Object.entries(stats.bloodGroupCounts).map(([bg, units]) => (
                      <div className="inv-bar" key={bg}>
                        <div className="inv-bar-label">{bg}</div>
                        <div className="inv-bar-track">
                          <div className="inv-bar-fill" style={{ width: `${Math.max(5, (units / maxUnits) * 100)}%` }} />
                        </div>
                        <div className="inv-bar-val">{units}u</div>
                      </div>
                    ))}
                  </div>
                ) : <div className="text-muted text-sm">Loading…</div>}
              </div>

              {/* Recent Requests */}
              <div className="card">
                <div className="section-header">
                  <div className="section-title">Recent Requests</div>
                  <Link href="/requests" className="btn btn-ghost btn-sm">View All</Link>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {requests.map(r => (
                    <div key={r.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{r.patientName}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.hospital} · {r.units} unit(s)</div>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                        <span className="bg-badge">{r.bloodGroup}</span>
                        <span className={`status-badge status-${r.status}`}>{r.status}</span>
                      </div>
                    </div>
                  ))}
                  {requests.length === 0 && <div className="text-muted text-sm">No requests yet.</div>}
                </div>
              </div>
            </div>

            {/* Recent Donors */}
            <div className="card" style={{ marginTop: 20 }}>
              <div className="section-header">
                <div className="section-title">Recent Donors</div>
                <Link href="/donors" className="btn btn-ghost btn-sm">View All</Link>
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Blood Group</th>
                      <th>Phone</th>
                      <th>Last Donated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {donors.map(d => (
                      <tr key={d.id}>
                        <td>{d.name}</td>
                        <td><span className="bg-badge">{d.bloodGroup}</span></td>
                        <td>{d.phone}</td>
                        <td>{d.lastDonated}</td>
                      </tr>
                    ))}
                    {donors.length === 0 && (
                      <tr><td colSpan={4} className="text-muted text-sm" style={{ padding: 20 }}>No donors yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
