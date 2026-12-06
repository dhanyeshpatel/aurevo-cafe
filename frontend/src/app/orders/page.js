'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { User, Search, LogOut, FileText, Award } from 'lucide-react';
import { apiRequest, formatInr } from '@/lib/api';
import { useShop } from '@/context/ShopContext';

export default function OrdersPortalPage() {
  const { auth, loginSession, logoutSession } = useShop();

  const [mode, setMode] = useState('LOGIN');
  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [regForm, setRegForm] = useState({ fullName: '', email: '', mobile: '', password: '', defaultAddress: '' });
  const [orders, setOrders] = useState([]);
  const [trackCode, setTrackCode] = useState('');
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (auth.token) {
      apiRequest('/orders/my', { token: auth.token })
        .then(setOrders)
        .catch(() => {});
    }
  }, [auth.token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/auth/login', { method: 'POST', body: loginForm });
      loginSession(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/auth/register', { method: 'POST', body: regForm });
      loginSession(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const o = await apiRequest(`/orders/code/${trackCode.trim()}`);
      setTrackedOrder(o);
    } catch (err) {
      setTrackedOrder(null);
      setError(err.message);
    }
  };

  return (
    <div className="py-5">
      <div className="container">
        <div className="row g-4">
          {/* Track Any Order */}
          <div className="col-lg-5">
            <div className="surface-card p-4 mb-4">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <Search size={18} /> Live Order Tracker
              </h5>
              <form onSubmit={handleTrack} className="d-flex gap-2 mb-3">
                <input
                  type="text"
                  className="form-control font-mono-code"
                  placeholder="AUR-ORD-2026-00001"
                  required
                  value={trackCode}
                  onChange={(e) => setTrackCode(e.target.value)}
                />
                <button className="btn btn-espresso px-3" type="submit">Track</button>
              </form>
              {trackedOrder && (
                <div className="p-3 rounded-3 bg-light border small">
                  <div className="fw-bold font-mono-code">{trackedOrder.orderCode}</div>
                  <div>Order Status: <strong className="text-primary">{trackedOrder.orderStatus}</strong></div>
                  <div>Payment: <strong>{trackedOrder.paymentStatus}</strong></div>
                  <div>Total: <strong className="font-mono-code">{formatInr(trackedOrder.totalInr)}</strong></div>
                  {trackedOrder.invoiceNumber && (
                    <Link href={`/invoice/${trackedOrder.invoiceNumber}`} className="btn btn-sm btn-gold mt-2 rounded-pill">
                      Open Tax Invoice ({trackedOrder.invoiceNumber})
                    </Link>
                  )}
                </div>
              )}
            </div>

            {!auth.customer ? (
              <div className="surface-card p-4">
                <div className="btn-group w-100 mb-3">
                  <button
                    type="button"
                    onClick={() => setMode('LOGIN')}
                    className={`btn ${mode === 'LOGIN' ? 'btn-espresso' : 'btn-outline-secondary'}`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('REGISTER')}
                    className={`btn ${mode === 'REGISTER' ? 'btn-espresso' : 'btn-outline-secondary'}`}
                  >
                    Create Customer ID
                  </button>
                </div>

                {error && <div className="alert alert-danger small">{error}</div>}

                {mode === 'LOGIN' ? (
                  <form onSubmit={handleLogin} className="d-grid gap-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Email, Mobile, or AUR-CUST-00001"
                      required
                      value={loginForm.identifier}
                      onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                    />
                    <input
                      type="password"
                      className="form-control"
                      placeholder="Password"
                      required
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                    />
                    <button type="submit" disabled={loading} className="btn btn-gold rounded-pill fw-bold">
                      {loading ? 'Signing in...' : 'Sign In'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleRegister} className="d-grid gap-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Full Name"
                      required
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                    />
                    <input
                      type="email"
                      className="form-control"
                      placeholder="Email Address"
                      required
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    />
                    <input
                      type="tel"
                      className="form-control"
                      placeholder="Mobile Number (+91 ...)"
                      required
                      value={regForm.mobile}
                      onChange={(e) => setRegForm({ ...regForm, mobile: e.target.value })}
                    />
                    <input
                      type="password"
                      className="form-control"
                      placeholder="Create Password (min 6 chars)"
                      minLength={6}
                      required
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                    />
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Default Delivery Address (Optional)"
                      value={regForm.defaultAddress}
                      onChange={(e) => setRegForm({ ...regForm, defaultAddress: e.target.value })}
                    />
                    <button type="submit" disabled={loading} className="btn btn-gold rounded-pill fw-bold">
                      {loading ? 'Creating Customer ID...' : 'Generate My Customer ID'}
                    </button>
                  </form>
                )}
              </div>
            ) : (
              <div className="surface-card p-4">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <span className="badge text-bg-dark font-mono-code mb-1">{auth.customer.customerCode}</span>
                    <h4 className="fw-bold mb-0 d-flex align-items-center gap-2">
                      <User size={18} /> {auth.customer.fullName}
                    </h4>
                  </div>
                  <button type="button" onClick={logoutSession} className="btn btn-sm btn-outline-danger">
                    <LogOut size={15} />
                  </button>
                </div>
                <div className="small text-muted mb-2">{auth.customer.email} • {auth.customer.mobile}</div>
                <div className="p-3 rounded-3 bg-light d-flex align-items-center justify-content-between">
                  <span className="small fw-semibold d-flex align-items-center gap-1">
                    <Award size={16} color="#8b5e34" /> Aurevo Loyalty Points
                  </span>
                  <span className="h5 fw-bold font-mono-code mb-0">{auth.customer.loyaltyPoints} pts</span>
                </div>
              </div>
            )}
          </div>

          {/* Order History */}
          <div className="col-lg-7">
            <div className="surface-card p-4">
              <h4 className="fw-bold mb-3">Your Order &amp; Invoice History</h4>
              {!auth.customer ? (
                <p className="text-muted mb-0">Sign in or create your Customer ID on the left to view all past orders and official invoices.</p>
              ) : orders.length === 0 ? (
                <p className="text-muted mb-0">No orders placed yet under {auth.customer.customerCode}.</p>
              ) : (
                <div className="d-grid gap-3">
                  {orders.map((o) => (
                    <div key={o.id} className="p-3 border rounded-4">
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                        <div>
                          <span className="fw-bold font-mono-code me-2">{o.orderCode}</span>
                          <span className="badge text-bg-secondary me-1">{o.orderStatus}</span>
                          <span className={`badge ${o.paymentStatus === 'PAID' ? 'text-bg-success' : 'text-bg-warning'}`}>
                            {o.paymentStatus}
                          </span>
                        </div>
                        <div className="fw-bold font-mono-code">{formatInr(o.totalInr)}</div>
                      </div>
                      <div className="small text-muted mb-2">
                        {o.items.map((i) => `${i.quantity}x ${i.itemName}`).join(', ')}
                      </div>
                      {o.invoiceNumber && (
                        <Link href={`/invoice/${o.invoiceNumber}`} className="btn btn-sm btn-espresso rounded-pill d-inline-flex align-items-center gap-1">
                          <FileText size={14} /> View Invoice ({o.invoiceNumber})
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
