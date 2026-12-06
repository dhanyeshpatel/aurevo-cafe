'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, CheckCircle, RefreshCw, PlusCircle, Settings, Mail, Users, ShoppingBag } from 'lucide-react';
import { apiRequest, formatInr } from '@/lib/api';
import { useShop } from '@/context/ShopContext';

export default function AdminPortalPage() {
  const { auth, loginSession, logoutSession } = useShop();

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [tab, setTab] = useState('ORDERS');
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [menu, setMenu] = useState([]);
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [newMenu, setNewMenu] = useState({
    slug: '',
    name: '',
    category: 'GLOBAL_COFFEE',
    subcategory: 'Global Classics',
    originCountry: 'Brazil',
    roastLevel: 'Medium',
    tastingNotes: '',
    shortDescription: '',
    ingredients: '',
    allergens: 'None',
    brewingMethod: 'Espresso',
    servingSize: '240 ml',
    priceInr: '280.00',
    caffeineMg: 120,
    isVeg: true,
    isFeatured: false,
    stockQty: 50,
    isAvailable: true,
    imageUrl: '/images/menu/espresso.jpg'
  });

  const isAdmin = auth.customer?.role === 'ADMIN';

  const loadAll = async (token) => {
    try {
      const [d, o, c, n, m, s] = await Promise.all([
        apiRequest('/admin/dashboard', { token }),
        apiRequest('/admin/orders', { token }),
        apiRequest('/admin/customers', { token }),
        apiRequest('/admin/notifications', { token }),
        apiRequest('/admin/menu', { token }),
        apiRequest('/admin/settings', { token })
      ]);
      setStats(d);
      setOrders(o);
      setCustomers(c);
      setNotifications(n);
      setMenu(m);
      setSettings(s);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (isAdmin && auth.token) {
      loadAll(auth.token);
    }
  }, [isAdmin, auth.token]);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiRequest('/auth/login', { method: 'POST', body: loginForm });
      if (res.customer.role !== 'ADMIN') {
        setError('This account does not have Owner/Admin permissions.');
        return;
      }
      loginSession(res);
    } catch (err) {
      setError(err.message);
    }
  };

  const verifyUpi = async (orderId) => {
    setError('');
    setNotice('');
    try {
      const inv = await apiRequest(`/admin/orders/${orderId}/verify-upi`, {
        method: 'POST',
        token: auth.token
      });
      setNotice(`Verified! Official Invoice ${inv.invoiceNumber} issued & greeting notifications logged.`);
      loadAll(auth.token);
    } catch (err) {
      setError(err.message);
    }
  };

  const changeOrderStatus = async (orderId, orderStatus) => {
    try {
      await apiRequest(`/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { orderStatus },
        token: auth.token
      });
      loadAll(auth.token);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setNotice('');
    setError('');
    try {
      const saved = await apiRequest('/admin/settings', {
        method: 'PUT',
        body: settings,
        token: auth.token
      });
      setSettings(saved);
      setNotice('Cafe & Real UPI ID settings saved to PostgreSQL!');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddMenu = async (e) => {
    e.preventDefault();
    setNotice('');
    setError('');
    try {
      await apiRequest('/admin/menu', {
        method: 'POST',
        body: { ...newMenu, priceInr: Number(newMenu.priceInr) },
        token: auth.token
      });
      setNotice(`Added "${newMenu.name}" to live catalog!`);
      loadAll(auth.token);
    } catch (err) {
      setError(err.message);
    }
  };

  if (!isAdmin) {
    return (
      <div className="py-5">
        <div className="container" style={{ maxWidth: '460px' }}>
          <div className="surface-card p-4 p-md-5">
            <div className="text-center mb-4">
              <ShieldCheck size={34} color="#8b5e34" className="mb-2" />
              <h3 className="fw-bold">AUREVO Owner Console</h3>
              <p className="small text-muted">Sign in to verify UPI payments, manage menu, view bills, and configure your real UPI ID.</p>
            </div>
            {error && <div className="alert alert-danger small">{error}</div>}
            <form onSubmit={handleAdminLogin} className="d-grid gap-3">
              <div>
                <label className="form-label small fw-semibold">Owner Email</label>
                <input
                  type="email"
                  className="form-control"
                  required
                  value={loginForm.identifier}
                  onChange={(e) => setLoginForm({ ...loginForm, identifier: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label small fw-semibold">Password</label>
                <input
                  type="password"
                  className="form-control"
                  required
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-espresso rounded-pill py-2 fw-bold">
                Sign In to Admin Console
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-4">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
          <div>
            <h2 className="fw-bold mb-0">AUREVO CAFE — Operations &amp; POS</h2>
            <div className="small text-muted">Signed in as {auth.customer.email}</div>
          </div>
          <div className="d-flex gap-2">
            <button type="button" onClick={() => loadAll(auth.token)} className="btn btn-sm btn-outline-dark rounded-pill d-flex align-items-center gap-1">
              <RefreshCw size={14} /> Refresh
            </button>
            <button type="button" onClick={logoutSession} className="btn btn-sm btn-outline-danger rounded-pill">
              Sign Out
            </button>
          </div>
        </div>

        {notice && <div className="alert alert-success">{notice}</div>}
        {error && <div className="alert alert-danger">{error}</div>}

        {stats && (
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3">
              <div className="surface-card p-3">
                <div className="small text-muted">Paid Revenue</div>
                <div className="h4 fw-bold font-mono-code mb-0">{formatInr(stats.paidRevenueInr)}</div>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="surface-card p-3">
                <div className="small text-muted">Total Orders / Invoices</div>
                <div className="h4 fw-bold font-mono-code mb-0">{stats.totalOrders} / {stats.totalInvoices}</div>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="surface-card p-3">
                <div className="small text-muted">Pending UPI Verifications</div>
                <div className="h4 fw-bold font-mono-code text-warning mb-0">{stats.pendingUpiVerifications}</div>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="surface-card p-3">
                <div className="small text-muted">Registered Customers</div>
                <div className="h4 fw-bold font-mono-code mb-0">{stats.totalCustomers}</div>
              </div>
            </div>
          </div>
        )}

        <div className="d-flex flex-wrap gap-2 mb-4">
          {[
            { id: 'ORDERS', label: 'Orders & UPI Verify', icon: ShoppingBag },
            { id: 'MENU', label: 'Menu & Stock', icon: PlusCircle },
            { id: 'CUSTOMERS', label: 'Customers', icon: Users },
            { id: 'GREETINGS', label: 'Email & SMS Greetings', icon: Mail },
            { id: 'SETTINGS', label: 'Real UPI & Cafe Settings', icon: Settings }
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`btn rounded-pill px-3 d-inline-flex align-items-center gap-2 ${
                  tab === t.id ? 'btn-espresso' : 'btn-outline-secondary'
                }`}
              >
                <Icon size={15} /> {t.label}
              </button>
            );
          })}
        </div>

        {tab === 'ORDERS' && (
          <div className="surface-card p-4">
            <h5 className="fw-bold mb-3">Live Barista Queue &amp; UPI Verification</h5>
            <div className="table-responsive">
              <table className="table align-middle small">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td className="font-mono-code fw-bold">{o.orderCode}</td>
                      <td>
                        <div>{o.customer.fullName}</div>
                        <div className="text-muted font-mono-code">{o.customer.customerCode}</div>
                      </td>
                      <td>{o.items.map((i) => `${i.quantity}x ${i.itemName}`).join(', ')}</td>
                      <td className="font-mono-code fw-bold">{formatInr(o.totalInr)}</td>
                      <td>
                        <span className={`badge ${o.paymentStatus === 'PAID' ? 'text-bg-success' : 'text-bg-warning'}`}>
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <select
                          className="form-select form-select-sm"
                          value={o.orderStatus}
                          onChange={(e) => changeOrderStatus(o.id, e.target.value)}
                        >
                          {['PENDING_PAYMENT', 'CONFIRMED', 'BREWING', 'READY', 'COMPLETED', 'CANCELLED'].map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                      <td>
                        {o.paymentStatus === 'UPI_SUBMITTED' ? (
                          <button
                            type="button"
                            onClick={() => verifyUpi(o.id)}
                            className="btn btn-sm btn-gold rounded-pill d-inline-flex align-items-center gap-1"
                          >
                            <CheckCircle size={14} /> Verify UPI &amp; Bill
                          </button>
                        ) : o.invoiceNumber ? (
                          <div className="d-flex flex-wrap gap-1">
                            <Link href={`/invoice/${o.invoiceNumber}`} className="btn btn-sm btn-outline-dark rounded-pill">
                              {o.invoiceNumber}
                            </Link>
                            <button
                              type="button"
                              onClick={() => verifyUpi(o.id)}
                              className="btn btn-sm btn-outline-secondary rounded-pill"
                            >
                              Re-verify
                            </button>
                          </div>
                        ) : (
                          <span className="text-muted">Awaiting Payment</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'MENU' && (
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="surface-card p-4">
                <h5 className="fw-bold mb-3">Add New Global Coffee / Bean / Food</h5>
                <form onSubmit={handleAddMenu} className="d-grid gap-2 small">
                  <input className="form-control form-control-sm" placeholder="Slug (e.g. brazil-santos-espresso)" required value={newMenu.slug} onChange={(e) => setNewMenu({ ...newMenu, slug: e.target.value })} />
                  <input className="form-control form-control-sm" placeholder="Item Name" required value={newMenu.name} onChange={(e) => setNewMenu({ ...newMenu, name: e.target.value })} />
                  <div className="row g-2">
                    <div className="col-6">
                      <select className="form-select form-select-sm" value={newMenu.category} onChange={(e) => setNewMenu({ ...newMenu, category: e.target.value })}>
                        <option value="GLOBAL_COFFEE">GLOBAL_COFFEE</option>
                        <option value="COFFEE_BEANS">COFFEE_BEANS</option>
                        <option value="FOOD_PAIRING">FOOD_PAIRING</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <input className="form-control form-control-sm" placeholder="Origin Country" required value={newMenu.originCountry} onChange={(e) => setNewMenu({ ...newMenu, originCountry: e.target.value })} />
                    </div>
                  </div>
                  <input className="form-control form-control-sm" placeholder="Tasting Notes" required value={newMenu.tastingNotes} onChange={(e) => setNewMenu({ ...newMenu, tastingNotes: e.target.value })} />
                  <input className="form-control form-control-sm" placeholder="Short Description" required value={newMenu.shortDescription} onChange={(e) => setNewMenu({ ...newMenu, shortDescription: e.target.value })} />
                  <textarea className="form-control form-control-sm" rows={2} placeholder="Exact Ingredients Used (Required)" required value={newMenu.ingredients} onChange={(e) => setNewMenu({ ...newMenu, ingredients: e.target.value })} />
                  <div className="row g-2">
                    <div className="col-6">
                      <input className="form-control form-control-sm" placeholder="Price INR" required value={newMenu.priceInr} onChange={(e) => setNewMenu({ ...newMenu, priceInr: e.target.value })} />
                    </div>
                    <div className="col-6">
                      <input className="form-control form-control-sm" placeholder="Serving Size" required value={newMenu.servingSize} onChange={(e) => setNewMenu({ ...newMenu, servingSize: e.target.value })} />
                    </div>
                  </div>
                  <input className="form-control form-control-sm" placeholder="Image Path (e.g. /images/menu/espresso.jpg)" required value={newMenu.imageUrl} onChange={(e) => setNewMenu({ ...newMenu, imageUrl: e.target.value })} />
                  <button type="submit" className="btn btn-gold btn-sm rounded-pill fw-bold mt-2">Add to Catalog</button>
                </form>
              </div>
            </div>
            <div className="col-lg-7">
              <div className="surface-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="fw-bold mb-0">Catalog ({menu.length} items)</h5>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark rounded-pill"
                    onClick={async () => {
                      try {
                        const res = await apiRequest('/admin/menu/import-catalog', { method: 'POST', token: auth.token });
                        setNotice(`World Catalog Import: ${res.existingPreserved} preserved, ${res.newlyInsertedPublished} published added, ${res.newlyInsertedDraft} drafts added.`);
                        loadAll(auth.token);
                      } catch (err) {
                        setError(err.message);
                      }
                    }}
                  >
                    Run World Catalog Import
                  </button>
                </div>
                <div className="table-responsive" style={{ maxHeight: '520px' }}>
                  <table className="table table-sm small align-middle">
                    <thead>
                      <tr><th>Name</th><th>Status</th><th>Price</th><th>Stock</th><th>Approve</th></tr>
                    </thead>
                    <tbody>
                      {menu.map((m) => (
                        <tr key={m.id}>
                          <td>
                            <div className="fw-semibold">{m.name}</div>
                            <div className="text-muted" style={{ fontSize: '0.72rem' }}>{m.region || m.originCountry}</div>
                          </td>
                          <td>
                            <span className={`badge ${m.catalogStatus === 'PUBLISHED' ? 'text-bg-success' : 'text-bg-secondary'}`}>
                              {m.catalogStatus}
                            </span>
                          </td>
                          <td className="font-mono-code">{m.priceInr ? formatInr(m.priceInr) : 'Pending'}</td>
                          <td>{m.stockQty}</td>
                          <td>
                            {!m.priceInr && m.catalogStatus === 'PUBLISHED' ? (
                              <button
                                type="button"
                                className="btn btn-sm btn-gold rounded-pill py-0 px-2"
                                onClick={async () => {
                                  const rawPrice = window.prompt(`Enter café-approved INR price for ${m.name}:`, '280');
                                  if (!rawPrice) return;
                                  const rawStock = window.prompt(`Enter initial stock quantity for ${m.name}:`, '30');
                                  if (!rawStock) return;
                                  try {
                                    await apiRequest(`/admin/menu/${m.id}/approve`, {
                                      method: 'PATCH',
                                      body: { priceInr: Number(rawPrice), stockQty: Number(rawStock), isAvailable: true },
                                      token: auth.token
                                    });
                                    setNotice(`Approved ${m.name} at INR ${rawPrice}.`);
                                    loadAll(auth.token);
                                  } catch (err) {
                                    setError(err.message);
                                  }
                                }}
                              >
                                Set Price
                              </button>
                            ) : (
                              <span className="text-muted">{m.isAvailable ? 'Live' : 'Draft / Off'}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === 'CUSTOMERS' && (
          <div className="surface-card p-4">
            <h5 className="fw-bold mb-3">Customer IDs ({customers.length})</h5>
            <div className="table-responsive">
              <table className="table table-sm small align-middle">
                <thead>
                  <tr><th>Customer ID</th><th>Name</th><th>Email</th><th>Mobile</th><th>Points</th><th>Role</th></tr>
                </thead>
                <tbody>
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td className="font-mono-code fw-bold">{c.customerCode}</td>
                      <td>{c.fullName}</td>
                      <td>{c.email}</td>
                      <td>{c.mobile}</td>
                      <td className="font-mono-code">{c.loyaltyPoints}</td>
                      <td><span className="badge text-bg-dark">{c.role}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'GREETINGS' && (
          <div className="surface-card p-4">
            <h5 className="fw-bold mb-3">Automated Customer Email &amp; SMS Greeting Logs</h5>
            <div className="table-responsive">
              <table className="table table-sm small align-middle">
                <thead>
                  <tr><th>Channel</th><th>Recipient</th><th>Subject</th><th>Status</th><th>Provider Info</th><th>Quick Free Send</th></tr>
                </thead>
                <tbody>
                  {notifications.map((n) => {
                    const cleanDigits = (n.recipient || '').replace(/[^0-9]/g, '');
                    const waDigits = cleanDigits.length === 10 ? `91${cleanDigits}` : cleanDigits;
                    return (
                      <tr key={n.id}>
                        <td><span className="badge text-bg-dark">{n.channel}</span></td>
                        <td>{n.recipient}</td>
                        <td>{n.subject}</td>
                        <td>
                          <span className={`badge ${n.deliveryStatus === 'SENT' ? 'text-bg-success' : 'text-bg-warning'}`}>
                            {n.deliveryStatus}
                          </span>
                        </td>
                        <td className="text-muted">{n.providerResponse}</td>
                        <td>
                          {n.channel === 'SMS' ? (
                            <a
                              href={`https://wa.me/${waDigits}?text=${encodeURIComponent(n.messageBody || n.subject)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-sm btn-success rounded-pill py-0 px-2"
                            >
                              Free WhatsApp
                            </a>
                          ) : (
                            <a
                              href={`mailto:${n.recipient}?subject=${encodeURIComponent(n.subject || 'AUREVO CAFE Greeting')}`}
                              className="btn btn-sm btn-outline-dark rounded-pill py-0 px-2"
                            >
                              Mail App
                            </a>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'SETTINGS' && settings && (
          <div className="surface-card p-4" style={{ maxWidth: '720px' }}>
            <h5 className="fw-bold mb-3">Real Merchant UPI ID &amp; Cafe Billing Settings</h5>
            <form onSubmit={handleSaveSettings} className="row g-3 small">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Cafe Name</label>
                <input className="form-control" required value={settings.cafeName} onChange={(e) => setSettings({ ...settings, cafeName: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">GSTIN</label>
                <input className="form-control font-mono-code" required value={settings.gstin} onChange={(e) => setSettings({ ...settings, gstin: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold text-primary">Your Real Merchant UPI ID</label>
                <input
                  className="form-control font-mono-code"
                  placeholder="e.g. yourname@okaxis or merchant@ybl"
                  value={settings.upiId || ''}
                  onChange={(e) => setSettings({ ...settings, upiId: e.target.value })}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">UPI Display Merchant Name</label>
                <input className="form-control" required value={settings.upiMerchantName} onChange={(e) => setSettings({ ...settings, upiMerchantName: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Phone</label>
                <input className="form-control" required value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Email</label>
                <input className="form-control" required value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold">Address</label>
                <input className="form-control" required value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value })} />
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-gold rounded-pill px-4 fw-bold">Save Live Settings</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
