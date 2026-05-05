'use client';
import { useEffect, useState } from 'react';
import Sidebar from '../Sidebar';
import AuthGuard from '../AuthGuard';

interface InventoryItem {
  id: string; bloodGroup: string; units: number; expiryDate: string; addedAt: string; location: string;
}

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const EMPTY = { bloodGroup: 'O+', units: '', expiryDate: '', location: 'Unit A' };

function getStockLevel(units: number) {
  if (units >= 20) return { label: 'High',     color: 'var(--success)' };
  if (units >= 10) return { label: 'Medium',   color: 'var(--warning)' };
  if (units >= 1)  return { label: 'Low',      color: 'var(--red-soft)' };
  return             { label: 'Out of Stock', color: 'var(--text-dim)' };
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => { fetchInventory(); }, []);

  async function fetchInventory() {
    const data = await fetch('/api/inventory').then(r => r.json());
    setItems(data);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMsg('');
    const res = await fetch('/api/inventory', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setMsg('Inventory updated!');
      setForm(EMPTY);
      fetchInventory();
      setTimeout(() => { setShowModal(false); setMsg(''); }, 1200);
    } else {
      const d = await res.json();
      setMsg('Error: ' + d.error);
    }
    setLoading(false);
  }

  const totalUnits = items.reduce((s, i) => s + i.units, 0);
  const maxUnits = Math.max(...items.map(i => i.units), 1);

  return (
    <AuthGuard>
      <div className="layout">
        <Sidebar />
        <div className="main">
          <div className="topbar">
            <span className="topbar-title">Inventory</span>
          </div>
          <div className="page-content">
            <div className="page-header">
              <div>
                <div className="page-title">Blood Inventory</div>
                <div className="page-sub">{totalUnits} total units across {items.length} blood groups</div>
              </div>
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                + Add Blood Units
              </button>
            </div>

            {/* Visual overview */}
            <div className="card section">
              <div className="section-title" style={{ marginBottom: 20 }}>Stock Overview</div>
              <div className="bar-chart">
                {items.map(item => (
                  <div className="bar-row" key={item.id}>
                    <div className="bar-key">{item.bloodGroup}</div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width: `${Math.max(5, (item.units / maxUnits) * 100)}%` }}>
                        {item.units}u
                      </div>
                    </div>
                    <div style={{ width: 80, textAlign: 'right', fontSize: 12 }}>
                      <span style={{ color: getStockLevel(item.units).color, fontWeight: 600 }}>
                        {getStockLevel(item.units).label}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Blood Group</th>
                      <th>Units Available</th>
                      <th>Storage Location</th>
                      <th>Expiry Date</th>
                      <th>Added On</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map(item => {
                      const stock = getStockLevel(item.units);
                      return (
                        <tr key={item.id}>
                          <td><span className="bg-badge">{item.bloodGroup}</span></td>
                          <td style={{ fontWeight: 700, fontSize: 16 }}>{item.units}</td>
                          <td>{item.location}</td>
                          <td>{item.expiryDate}</td>
                          <td style={{ color: 'var(--text-muted)' }}>{item.addedAt}</td>
                          <td>
                            <span style={{
                              color: stock.color,
                              fontSize: 12,
                              fontWeight: 600,
                              background: stock.color + '22',
                              padding: '3px 10px',
                              borderRadius: 20,
                            }}>
                              {stock.label}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => { if (e.target === e.currentTarget) setShowModal(false); }}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Add Blood Units</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <p className="text-muted text-sm" style={{ marginBottom: 20 }}>
              If this blood group already exists in inventory, the units will be added to the existing stock.
            </p>

            {msg && <div className={msg.startsWith('Error') ? 'error-msg' : 'success-msg'}>{msg}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Blood Group *</label>
                  <select value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })}>
                    {BLOOD_GROUPS.map(bg => <option key={bg}>{bg}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Units to Add *</label>
                  <input type="number" min={1} value={form.units} onChange={e => setForm({ ...form, units: e.target.value })} placeholder="Number of units" required />
                </div>
                <div className="form-group">
                  <label>Expiry Date *</label>
                  <input type="date" value={form.expiryDate} onChange={e => setForm({ ...form, expiryDate: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Storage Location</label>
                  <select value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}>
                    {['Unit A','Unit B','Unit C','Unit D'].map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Add to Inventory'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuthGuard>
  );
}
