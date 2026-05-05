'use client';
import { useEffect, useState } from 'react';
import Sidebar from '../Sidebar';
import AuthGuard from '../AuthGuard';

interface BloodRequest {
  id: string; patientName: string; bloodGroup: string; units: number;
  hospital: string; urgency: 'critical'|'urgent'|'normal'; status: 'pending'|'approved'|'rejected'|'fulfilled';
  requestedAt: string; notes: string;
}

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const EMPTY = { patientName: '', bloodGroup: 'O+', units: '1', hospital: '', urgency: 'normal', notes: '' };

export default function RequestsPage() {
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => { fetchRequests(); }, []);

  async function fetchRequests() {
    const data = await fetch('/api/requests').then(r => r.json());
    setRequests(data);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setMsg('');
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setMsg('Request submitted!');
      setForm(EMPTY);
      fetchRequests();
      setTimeout(() => { setShowModal(false); setMsg(''); }, 1200);
    } else {
      const d = await res.json();
      setMsg('Error: ' + d.error);
    }
    setLoading(false);
  }

  const filtered = filter === 'all' ? requests : requests.filter(r => r.status === filter);

  return (
    <AuthGuard>
      <div className="layout">
        <Sidebar />
        <div className="main">
          <div className="topbar">
            <span className="topbar-title">Blood Requests</span>
          </div>
          <div className="page-content">
            <div className="page-header">
              <div>
                <div className="page-title">Blood Requests</div>
                <div className="page-sub">{requests.filter(r => r.status === 'pending').length} pending · {requests.length} total</div>
              </div>
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                + New Request
              </button>
            </div>

            {/* Filter tabs */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              {['all','pending','approved','fulfilled','rejected'].map(f => (
                <button
                  key={f}
                  className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setFilter(f)}
                  style={{ textTransform: 'capitalize' }}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="card">
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Blood Group</th>
                      <th>Units</th>
                      <th>Hospital</th>
                      <th>Urgency</th>
                      <th>Status</th>
                      <th>Requested</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(r => (
                      <tr key={r.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{r.patientName}</div>
                          {r.notes && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{r.notes}</div>}
                        </td>
                        <td><span className="bg-badge">{r.bloodGroup}</span></td>
                        <td style={{ fontWeight: 700 }}>{r.units}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{r.hospital}</td>
                        <td>
                          <span className={`status-badge urgency-${r.urgency}`} style={{ textTransform: 'capitalize' }}>
                            {r.urgency}
                          </span>
                        </td>
                        <td>
                          <span className={`status-badge status-${r.status}`} style={{ textTransform: 'capitalize' }}>
                            {r.status}
                          </span>
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                          {new Date(r.requestedAt).toLocaleDateString('en-IN')}
                        </td>
                      </tr>
                    ))}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={7} style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
                          No requests found.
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
              <div className="modal-title">New Blood Request</div>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>

            {msg && <div className={msg.startsWith('Error') ? 'error-msg' : 'success-msg'}>{msg}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Patient Name *</label>
                  <input value={form.patientName} onChange={e => setForm({ ...form, patientName: e.target.value })} placeholder="Patient full name" required />
                </div>
                <div className="form-group">
                  <label>Blood Group *</label>
                  <select value={form.bloodGroup} onChange={e => setForm({ ...form, bloodGroup: e.target.value })}>
                    {BLOOD_GROUPS.map(bg => <option key={bg}>{bg}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Units Required *</label>
                  <input type="number" min={1} value={form.units} onChange={e => setForm({ ...form, units: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Hospital *</label>
                  <input value={form.hospital} onChange={e => setForm({ ...form, hospital: e.target.value })} placeholder="Hospital name" required />
                </div>
                <div className="form-group">
                  <label>Urgency</label>
                  <select value={form.urgency} onChange={e => setForm({ ...form, urgency: e.target.value })}>
                    <option value="normal">Normal</option>
                    <option value="urgent">Urgent</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
                <div className="form-group full">
                  <label>Notes</label>
                  <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Additional details…" rows={3} style={{ resize: 'vertical' }} />
                </div>
              </div>
              <div style={{ marginTop: 24, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Submitting…' : 'Submit Request'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuthGuard>
  );
}
