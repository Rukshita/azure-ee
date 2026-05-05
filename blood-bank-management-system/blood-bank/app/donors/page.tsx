'use client';
import { useEffect, useState } from 'react';
import Sidebar from '../Sidebar';
import AuthGuard from '../AuthGuard';

interface Donor {
  id: string; name: string; bloodGroup: string; age: number;
  phone: string; email: string; lastDonated: string; units: number; createdAt: string;
}

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

const EMPTY = { name: '', bloodGroup: 'O+', age: '', phone: '', email: '', lastDonated: '', units: '1' };

export default function DonorsPage() {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchDonors(); }, []);

  async function fetchDonors() {
    const data = await fetch('/api/donors').then(r => r.json());
    setDonors(data);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMsg('');
    const res = await fetch('/api/donors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setMsg('Donor registered successfully!');
      setForm(EMPTY);
      fetchDonors();
      setTimeout(() => { setShowModal(false); setMsg(''); }, 1200);
    } else {
      const d = await res.json();
      setMsg('Error: ' + d.error);
    }
    setLoading(false);
  }

  const filtered = donors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.bloodGroup.toLowerCase().includes(search.toLowerCase()) ||
    d.phone.includes(search)
  );

  return (
    <AuthGuard>
      <div className="layout">
        <Sidebar />
        <div className="main">
          <div className="topbar">
            <span className="topbar-title">Donors</span>
          </div>
          <div className="page-content">
            <div className="page-header">
              <div>
                <div className="page-title">Donor Registry</div>
                <div className="page-sub">{donors.length} registered donors</div>
              </div>
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                + Register Donor
              </button>
            </div>

            <div className="card">
              <div style={{ marginBottom: 16 }}>
                <input
                  type="text"
                  placeholder="Search by name, blood group or phone…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  style={{ maxWidth: 380 }}
                />
              </div>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Blood Group</th>
                      <th>Age</th>
                      <th>Phone</th>
                      <th>Email</th>
                      <th>Last Donated</th>
                      <th>Units</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(d => (
                      <tr key={d.id}>
                        <td style={{ fontWeight: 600 }}>{d.name}</td>
                        <td><span className="bg-badge">{d.bloodGroup}</span></td>
                        <td>{d.age}</td>
                        <td>{d.phone}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{d.email || '—'}</td>
                        <td>{d.lastDonated}</td>
                        <td>{d.units}</td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={7} style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
                          No donors found.
                        </td>
                      </tr>
                    )}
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
              <div className="modal-title">Register New Donor</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            {msg && <div className={msg.startsWith('Error') ? 'error-msg' : 'success-msg'}>{msg}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Full Name *</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Donor name" required />
                </div>
                <div className="form-group">
                  <label>Blood Group *</label>
                  <select value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })}>
                    {BLOOD_GROUPS.map(bg => <option key={bg}>{bg}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Age *</label>
                  <input type="number" min={18} max={65} value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} placeholder="Age" required />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="Mobile number" required />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="Email address" />
                </div>
                <div className="form-group">
                  <label>Last Donated</label>
                  <input type="date" value={form.lastDonated} onChange={e => setForm({ ...form, lastDonated: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Units Donated</label>
                  <input type="number" min={1} value={form.units} onChange={e => setForm({ ...form, units: e.target.value })} />
                </div>
              </div>
              <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving…' : 'Register Donor'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuthGuard>
  );
}
