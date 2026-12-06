'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Star, Send, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import { useShop } from '@/context/ShopContext';

function FeedbackContent() {
  const searchParams = useSearchParams();
  const orderFromLink = searchParams.get('order') || '';
  const { auth } = useShop();

  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({
    orderCode: orderFromLink,
    customerName: auth.customer?.fullName || '',
    customerEmail: auth.customer?.email || '',
    rating: 5,
    brewQualityRating: 5,
    serviceRating: 5,
    comment: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/feedback').then(setReviews).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const created = await apiRequest('/feedback', { method: 'POST', body: form });
      setReviews((prev) => [created, ...prev]);
      setSubmitted(true);
      setForm({ ...form, comment: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <span className="text-uppercase small fw-bold" style={{ color: '#8b5e34', letterSpacing: '0.14em' }}>
            Guest Voices
          </span>
          <h1 className="display-5 fw-bold">Share Your AUREVO Experience</h1>
          <p className="text-muted mx-auto" style={{ maxWidth: '580px' }}>
            We send every customer a personal greeting and feedback invitation after each order. Tell us how your brew tasted!
          </p>
        </div>

        <div className="row g-4">
          <div className="col-lg-5">
            <div className="surface-card p-4">
              <h5 className="fw-bold mb-3">Rate Your Visit / Order</h5>
              {submitted && (
                <div className="alert alert-success d-flex align-items-center gap-2 small">
                  <CheckCircle2 size={18} /> Thank you! Your feedback has been recorded in our guestbook.
                </div>
              )}
              {error && <div className="alert alert-danger small">{error}</div>}

              <form onSubmit={handleSubmit} className="d-grid gap-3">
                <div>
                  <label className="form-label small fw-semibold">Your Name</label>
                  <input
                    type="text"
                    className="form-control"
                    required
                    value={form.customerName}
                    onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label small fw-semibold">Email (Optional)</label>
                  <input
                    type="email"
                    className="form-control"
                    value={form.customerEmail}
                    onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                  />
                </div>
                <div>
                  <label className="form-label small fw-semibold">Order Code (Optional)</label>
                  <input
                    type="text"
                    className="form-control font-mono-code"
                    placeholder="AUR-ORD-2026-00001"
                    value={form.orderCode}
                    onChange={(e) => setForm({ ...form, orderCode: e.target.value })}
                  />
                </div>
                <div className="row g-2">
                  <div className="col-4">
                    <label className="form-label small fw-semibold">Overall</label>
                    <select className="form-select" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                    </select>
                  </div>
                  <div className="col-4">
                    <label className="form-label small fw-semibold">Brew</label>
                    <select className="form-select" value={form.brewQualityRating} onChange={(e) => setForm({ ...form, brewQualityRating: Number(e.target.value) })}>
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                    </select>
                  </div>
                  <div className="col-4">
                    <label className="form-label small fw-semibold">Service</label>
                    <select className="form-select" value={form.serviceRating} onChange={(e) => setForm({ ...form, serviceRating: Number(e.target.value) })}>
                      {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} ★</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="form-label small fw-semibold">Your Review</label>
                  <textarea
                    className="form-control"
                    rows={3}
                    required
                    placeholder="Tell us about your coffee, beans, or pastry..."
                    value={form.comment}
                    onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  />
                </div>
                <button type="submit" className="btn btn-gold rounded-pill fw-bold d-inline-flex align-items-center justify-content-center gap-2">
                  <Send size={16} /> Submit Feedback
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="d-grid gap-3">
              {reviews.length === 0 ? (
                <div className="surface-card p-5 text-center text-muted">
                  Be the first guest to share a review for AUREVO CAFE!
                </div>
              ) : (
                reviews.map((r) => (
                  <div key={r.id} className="surface-card p-4">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="fw-bold">{r.customerName}</div>
                      <div className="d-flex gap-1">
                        {Array.from({ length: r.rating }).map((_, idx) => (
                          <Star key={idx} size={15} fill="#c59b5f" color="#c59b5f" />
                        ))}
                      </div>
                    </div>
                    <p className="mb-1">&ldquo;{r.comment}&rdquo;</p>
                    <div className="small text-muted">
                      {new Date(r.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function FeedbackPage() {
  return (
    <Suspense fallback={<div className="container py-5 text-center">Loading feedback...</div>}>
      <FeedbackContent />
    </Suspense>
  );
}
