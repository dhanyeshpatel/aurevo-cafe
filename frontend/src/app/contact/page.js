'use client';

import { useState } from 'react';
import { Calendar, MapPin, Phone, Mail, Clock, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '@/lib/api';

export default function ContactPage() {
  const [form, setForm] = useState({
    guestName: '',
    guestEmail: '',
    guestMobile: '',
    partySize: 2,
    reservationDatetime: '',
    occasion: 'Coffee Tasting',
    notes: ''
  });
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReserve = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const isoTime = new Date(form.reservationDatetime).toISOString();
      const res = await apiRequest('/reservations', {
        method: 'POST',
        body: { ...form, reservationDatetime: isoTime }
      });
      setConfirmation(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <span className="text-uppercase small fw-bold" style={{ color: '#8b5e34', letterSpacing: '0.14em' }}>
            Visit AUREVO CAFE
          </span>
          <h1 className="display-5 fw-bold">Reserve a Tasting Table</h1>
        </div>

        <div className="row g-4">
          <div className="col-lg-5">
            <div className="section-dark p-4 p-md-5 rounded-4 h-100">
              <h3 className="text-warning fw-bold mb-4">Roastery Flagship</h3>
              <div className="d-grid gap-3 small">
                <div className="d-flex gap-3">
                  <MapPin size={18} className="text-warning flex-shrink-0" />
                  <span>14, Emerald Promenade, Sindhu Bhavan Road, Ahmedabad, Gujarat 380054</span>
                </div>
                <div className="d-flex gap-3">
                  <Clock size={18} className="text-warning flex-shrink-0" />
                  <span>Monday – Sunday: 7:30 AM to 11:30 PM</span>
                </div>
                <div className="d-flex gap-3">
                  <Phone size={18} className="text-warning flex-shrink-0" />
                  <span>+91 98765 43210</span>
                </div>
                <div className="d-flex gap-3">
                  <Mail size={18} className="text-warning flex-shrink-0" />
                  <span>concierge@aurevocafe.com</span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="surface-card p-4 p-md-5">
              <h4 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <Calendar size={20} /> Book Your Table
              </h4>

              {confirmation && (
                <div className="alert alert-success">
                  <div className="fw-bold d-flex align-items-center gap-2 mb-1">
                    <CheckCircle2 size={18} /> Table Confirmed!
                  </div>
                  <div className="small">
                    Reservation Code: <strong className="font-mono-code">{confirmation.reservationCode}</strong> for {confirmation.partySize} guests.
                  </div>
                </div>
              )}
              {error && <div className="alert alert-danger small">{error}</div>}

              <form onSubmit={handleReserve} className="row g-3">
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Guest Name</label>
                  <input type="text" className="form-control" required value={form.guestName} onChange={(e) => setForm({ ...form, guestName: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Mobile Number</label>
                  <input type="tel" className="form-control" required value={form.guestMobile} onChange={(e) => setForm({ ...form, guestMobile: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Email</label>
                  <input type="email" className="form-control" required value={form.guestEmail} onChange={(e) => setForm({ ...form, guestEmail: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Party Size</label>
                  <input type="number" min={1} max={20} className="form-control" required value={form.partySize} onChange={(e) => setForm({ ...form, partySize: Number(e.target.value) })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Date &amp; Time</label>
                  <input type="datetime-local" className="form-control" required value={form.reservationDatetime} onChange={(e) => setForm({ ...form, reservationDatetime: e.target.value })} />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-semibold">Occasion</label>
                  <select className="form-select" value={form.occasion} onChange={(e) => setForm({ ...form, occasion: e.target.value })}>
                    <option>Coffee Tasting</option>
                    <option>Casual Catch-up</option>
                    <option>Business Meeting</option>
                    <option>Birthday / Celebration</option>
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label small fw-semibold">Special Requests</label>
                  <textarea className="form-control" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
                <div className="col-12">
                  <button type="submit" disabled={loading} className="btn btn-gold btn-lg rounded-pill px-5 fw-bold">
                    {loading ? 'Confirming...' : 'Confirm Reservation'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
