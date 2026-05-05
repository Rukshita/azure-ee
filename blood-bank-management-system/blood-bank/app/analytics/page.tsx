'use client';
import { useEffect, useState } from 'react';
import Sidebar from '../Sidebar';
import AuthGuard from '../AuthGuard';

interface Analytics {
  totalDonors: number;
  totalUnits: number;
  pendingRequests: number;
  fulfilledRequests: number;
  criticalRequests: number;
  totalRequests: number;
  bloodGroupCounts: Record<string, number>;
  donorByGroup: Record<string, number>;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    fetch('/api/analytics').then(r => r.json()).then(setData);
  }, []);

  if (!data) return (
    <AuthGuard>
      <div className="layout">
        <Sidebar />
        <div className="main">
          <div className="topbar"><span className="topbar-title">Analytics</span></div>
          <div className="page-content"><div className="text-muted">Loading analytics…</div></div>
        </div>
      </div>
    </AuthGuard>
  );

  const maxInv = Math.max(...Object.values(data.bloodGroupCounts), 1);
  const maxDon = Math.max(...Object.values(data.donorByGroup), 1);

  const fulfillmentRate = data.totalRequests > 0
    ? Math.round((data.fulfilledRequests / data.totalRequests) * 100)
    : 0;

  return (
    <AuthGuard>
      <div className="layout">
        <Sidebar />
        <div className="main">
          <div className="topbar">
            <span className="topbar-title">Analytics</span>
          </div>
          <div className="page-content">
            <div className="page-header">
              <div>
                <div className="page-title">Analytics &amp; Reports</div>
                <div className="page-sub">Blood bank performance overview</div>
              </div>
            </div>

            {/* KPI Grid */}
            <div className="stats-grid" style={{ marginBottom: 28 }}>
              {[
                { label: 'Total Donors',        value: data.totalDonors,       icon: '👤', color: 'var(--info)'    },
                { label: 'Total Blood Units',   value: data.totalUnits,        icon: '🩸', color: 'var(--red)'    },
                { label: 'Fulfillment Rate',    value: fulfillmentRate + '%',  icon: '✅', color: 'var(--success)' },
                { label: 'Critical Requests',   value: data.criticalRequests,  icon: '🚨', color: 'var(--warning)' },
              ].map(kpi => (
                <div className="stat-card" key={kpi.label}>
                  <div className="stat-label">{kpi.label}</div>
                  <div className="stat-value" style={{ color: kpi.color }}>{kpi.value}</div>
                  <div className="stat-icon">{kpi.icon}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              {/* Inventory by Blood Group */}
              <div className="card">
                <div className="section-title" style={{ marginBottom: 20 }}>🩸 Inventory by Blood Group</div>
                <div className="bar-chart">
                  {Object.entries(data.bloodGroupCounts).map(([bg, units]) => (
                    <div className="bar-row" key={bg}>
                      <div className="bar-key">{bg}</div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${Math.max(6, (units / maxInv) * 100)}%` }}>
                          {units}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Donors by Blood Group */}
              <div className="card">
                <div className="section-title" style={{ marginBottom: 20 }}>👤 Donors by Blood Group</div>
                <div className="bar-chart">
                  {Object.entries(data.donorByGroup).map(([bg, count]) => (
                    <div className="bar-row" key={bg}>
                      <div className="bar-key">{bg}</div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{
                          width: `${Math.max(6, (count / maxDon) * 100)}%`,
                          background: 'linear-gradient(90deg, var(--info), #60a5fa)',
                        }}>
                          {count}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Request Status Breakdown */}
              <div className="card">
                <div className="section-title" style={{ marginBottom: 20 }}>📋 Request Status Breakdown</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    { label: 'Pending',   value: data.pendingRequests,                                         color: 'var(--warning)' },
                    { label: 'Fulfilled', value: data.fulfilledRequests,                                        color: 'var(--success)' },
                    { label: 'Critical',  value: data.criticalRequests,                                         color: 'var(--red)'     },
                    { label: 'Total',     value: data.totalRequests,                                            color: 'var(--info)'    },
                  ].map(item => (
                    <div key={item.label} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: 'var(--surface2)', borderRadius: 10 }}>
                      <span style={{ fontSize: 14, color: 'var(--text-muted)' }}>{item.label} Requests</span>
                      <span style={{ fontSize: 22, fontWeight: 800, color: item.color, fontFamily: 'var(--font-display)' }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Blood Availability Summary */}
              <div className="card">
                <div className="section-title" style={{ marginBottom: 20 }}>📦 Stock Health</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {Object.entries(data.bloodGroupCounts).map(([bg, units]) => {
                    const pct = Math.round((units / data.totalUnits) * 100);
                    const level = units >= 20 ? 'High' : units >= 10 ? 'Medium' : units >= 1 ? 'Low' : 'Out';
                    const clr   = units >= 20 ? 'var(--success)' : units >= 10 ? 'var(--warning)' : 'var(--red-soft)';
                    return (
                      <div key={bg} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ width: 36, fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--red-soft)', fontSize: 13 }}>{bg}</span>
                        <div style={{ flex: 1, height: 6, background: 'var(--surface2)', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${pct}%`, background: clr, borderRadius: 3 }} />
                        </div>
                        <span style={{ fontSize: 12, color: clr, fontWeight: 600, width: 52, textAlign: 'right' }}>{level}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="divider" />
                <div style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  <span style={{ color: 'var(--success)' }}>● High ≥20</span>
                  <span style={{ color: 'var(--warning)' }}>● Medium ≥10</span>
                  <span style={{ color: 'var(--red-soft)' }}>● Low &lt;10</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
