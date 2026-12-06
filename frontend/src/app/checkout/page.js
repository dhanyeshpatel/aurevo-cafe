'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import QRCode from 'qrcode';
import { QrCode, CheckCircle2, CreditCard, AlertCircle, FileText, UserCheck } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { apiRequest, formatInr } from '@/lib/api';

export default function CheckoutPage() {
  const { cart, cartSubtotal, auth, clearCart, loginSession } = useShop();

  const [customerMode, setCustomerMode] = useState(auth.customer ? 'LOGGED_IN' : 'NEW_GUEST');
  const [customerCode, setCustomerCode] = useState(auth.customer?.customerCode || '');
  const [guest, setGuest] = useState({
    fullName: auth.customer?.fullName || '',
    email: auth.customer?.email || '',
    mobile: auth.customer?.mobile || '',
    defaultAddress: auth.customer?.defaultAddress || ''
  });

  const [diningMode, setDiningMode] = useState('DINE_IN');
  const [tableNumber, setTableNumber] = useState('T-04');
  const [deliveryAddress, setDeliveryAddress] = useState(auth.customer?.defaultAddress || '');
  const [notes, setNotes] = useState('');

  const [settings, setSettings] = useState({ gstRatePercent: 5, deliveryFeeInr: 45, razorpayConfigured: false });
  const [order, setOrder] = useState(null);
  const [upiData, setUpiData] = useState(null);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [utr, setUtr] = useState('');
  const [utrSubmitted, setUtrSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/settings/public').then(setSettings).catch(() => {});
  }, []);

  useEffect(() => {
    if (auth.customer) {
      setCustomerMode('LOGGED_IN');
      setCustomerCode(auth.customer.customerCode);
    }
  }, [auth.customer]);

  // Poll order status after UTR submission so when Admin verifies, invoice appears immediately
  useEffect(() => {
    if (!order || !utrSubmitted || order.invoiceNumber) return;
    const timer = setInterval(async () => {
      try {
        const fresh = await apiRequest(`/orders/code/${order.orderCode}`);
        setOrder(fresh);
      } catch {
        // ignore transient poll error
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [order, utrSubmitted]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = {
        diningMode,
        tableNumber: diningMode === 'DINE_IN' ? tableNumber : null,
        deliveryAddress: diningMode === 'DELIVERY' ? deliveryAddress : null,
        notes,
        items: cart.map((c) => ({
          menuItemId: c.id,
          quantity: c.quantity,
          customization: c.customization || ''
        }))
      };

      if (customerMode === 'EXISTING_ID') {
        payload.customerCode = customerCode.trim();
      } else if (customerMode === 'NEW_GUEST') {
        payload.guestCustomer = guest;
      }

      const created = await apiRequest('/orders', {
        method: 'POST',
        body: payload,
        token: auth.token
      });
      if (created.authToken) {
        loginSession({ token: created.authToken, customer: created.customer });
      }
      setOrder(created);
      clearCart();

      const upi = await apiRequest(`/payments/upi/initiate/${created.orderCode}`, { method: 'POST' });
      setUpiData(upi);
      if (upi.upiConfigured && upi.upiUri) {
        const qr = await QRCode.toDataURL(upi.upiUri, { width: 260, margin: 2 });
        setQrDataUrl(qr);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitUtr = async (e) => {
    e.preventDefault();
    if (!order) return;
    setLoading(true);
    setError('');
    try {
      await apiRequest(`/payments/upi/submit-utr/${order.orderCode}`, {
        method: 'POST',
        body: { utrReference: utr.trim() }
      });
      setUtrSubmitted(true);
      const fresh = await apiRequest(`/orders/code/${order.orderCode}`);
      setOrder(fresh);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRazorpayPay = async () => {
    if (!order) return;
    setLoading(true);
    setError('');
    try {
      const rzData = await apiRequest(`/payments/razorpay/initiate/${order.orderCode}`, { method: 'POST' });
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://checkout.razorpay.com/v1/checkout.js';
          script.onload = resolve;
          script.onerror = () => reject(new Error('Failed to load Razorpay Checkout SDK'));
          document.body.appendChild(script);
        });
      }
      const rzp = new window.Razorpay({
        key: rzData.keyId,
        amount: rzData.amountPaise,
        currency: rzData.currency,
        name: 'AUREVO CAFE',
        description: `Order ${order.orderCode}`,
        order_id: rzData.razorpayOrderId,
        prefill: {
          name: order.customer.fullName,
          email: order.customer.email,
          contact: order.customer.mobile
        },
        theme: { color: '#160f0b' },
        handler: async (resp) => {
          try {
            await apiRequest('/payments/razorpay/verify', {
              method: 'POST',
              body: {
                razorpayOrderId: resp.razorpay_order_id,
                razorpayPaymentId: resp.razorpay_payment_id,
                razorpaySignature: resp.razorpay_signature
              }
            });
            const fresh = await apiRequest(`/orders/code/${order.orderCode}`);
            setOrder(fresh);
          } catch (err) {
            setError(err.message);
          }
        }
      });
      rzp.open();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const round2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
  const gstRate = Number(settings.gstRatePercent || 5);
  const estimatedGst = round2((cartSubtotal * gstRate) / 100);
  const estimatedDelivery = diningMode === 'DELIVERY' ? Number(settings.deliveryFeeInr || 45) : 0;
  const estimatedTotal = round2(cartSubtotal + estimatedGst + estimatedDelivery);

  if (order) {
    return (
      <div className="py-5">
        <div className="container" style={{ maxWidth: '820px' }}>
          <div className="surface-card p-4 p-md-5">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-3 border-bottom">
              <div>
                <span className="badge text-bg-dark font-mono-code mb-2">{order.orderCode}</span>
                <h2 className="fw-bold mb-0">Complete Your Payment</h2>
                <div className="small text-muted">
                  Customer ID: <strong className="font-mono-code">{order.customer.customerCode}</strong> ({order.customer.fullName})
                </div>
              </div>
              <div className="text-md-end">
                <div className="small text-muted">Grand Total</div>
                <div className="h3 fw-bold font-mono-code mb-0">{formatInr(order.totalInr)}</div>
              </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {order.invoiceNumber ? (
              <div className="alert alert-success p-4">
                <div className="d-flex align-items-center gap-2 fw-bold fs-5 mb-2">
                  <CheckCircle2 size={24} /> Payment Verified &amp; Official Tax Invoice Issued!
                </div>
                <p className="mb-3">
                  Invoice <strong className="font-mono-code">{order.invoiceNumber}</strong> has been generated, and your AUREVO CAFE greeting + feedback link has been dispatched to <strong>{order.customer.email}</strong> and <strong>{order.customer.mobile}</strong>.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <Link href={`/invoice/${order.invoiceNumber}`} className="btn btn-espresso rounded-pill px-4 d-inline-flex align-items-center gap-2">
                    <FileText size={16} /> View &amp; Print Official Bill
                  </Link>
                  <Link href={`/feedback?order=${order.orderCode}`} className="btn btn-gold rounded-pill px-4">
                    Share Your Feedback
                  </Link>
                </div>
              </div>
            ) : (
              <div className="row g-4 align-items-center">
                <div className="col-md-6 text-center">
                  {upiData?.upiConfigured && qrDataUrl ? (
                    <div className="p-3 border rounded-4 bg-light" data-upi-uri={upiData.upiUri}>
                      <div className="small fw-bold text-uppercase mb-2 d-flex align-items-center justify-content-center gap-1">
                        <QrCode size={16} /> Scan &amp; Pay with Any UPI App
                      </div>
                      <img src={qrDataUrl} alt="AUREVO CAFE UPI QR Code" className="img-fluid rounded-3 mb-2" />
                      <div className="small font-mono-code text-dark fw-semibold">{upiData.upiId}</div>
                      <div className="small text-muted">Amount: <span className="font-mono-code fw-bold">{formatInr(upiData.amountInr)}</span></div>
                      <div className="small text-muted">GPay • PhonePe • Paytm • BHIM</div>
                    </div>
                  ) : (
                    <div className="alert alert-warning text-start small">
                      <AlertCircle size={16} className="me-1" />
                      <strong>Merchant UPI ID Not Configured Yet:</strong> Owner can add the real UPI ID in{' '}
                      <Link href="/admin">Admin Settings</Link> or <code>.env</code> (<code>AUREVO_UPI_ID</code>), then refresh this page to generate the live QR code.
                    </div>
                  )}
                </div>

                <div className="col-md-6">
                  {!utrSubmitted ? (
                    <form onSubmit={handleSubmitUtr}>
                      <h5 className="fw-bold mb-2">Confirm UPI Transaction</h5>
                      <p className="small text-muted mb-3">
                        After paying <strong>{formatInr(order.totalInr)}</strong> via UPI, enter your 12-digit UTR / Transaction Reference ID below.
                      </p>
                      <div className="mb-3">
                        <label className="form-label small fw-semibold">UPI UTR / Reference Number</label>
                        <input
                          type="text"
                          className="form-control font-mono-code"
                          placeholder="e.g. 432198765432"
                          minLength={6}
                          required
                          value={utr}
                          onChange={(e) => setUtr(e.target.value)}
                        />
                      </div>
                      <button type="submit" disabled={loading} className="btn btn-gold w-100 rounded-pill py-2 fw-bold">
                        {loading ? 'Submitting...' : 'Submit UTR & Request Invoice'}
                      </button>
                    </form>
                  ) : (
                    <div className="alert alert-info">
                      <h6 className="fw-bold mb-1">UTR Submitted ({utr})</h6>
                      <p className="small mb-2">
                        Status: <strong>{order.paymentStatus}</strong>. As soon as our Barista/Admin clicks Verify in the POS queue, your official sequential invoice &amp; greeting email/SMS will appear automatically here.
                      </p>
                      <Link href="/orders" className="btn btn-sm btn-outline-dark rounded-pill">
                        Track Order Status
                      </Link>
                    </div>
                  )}

                  <hr className="my-3" />
                  <div className="p-3 rounded-3 bg-light border">
                    <div className="small fw-bold mb-1 d-flex align-items-center gap-1">
                      <CreditCard size={15} /> Pay via Debit / Credit Card or Netbanking
                    </div>
                    {settings.razorpayConfigured ? (
                      <button
                        type="button"
                        disabled={loading}
                        onClick={handleRazorpayPay}
                        className="btn btn-espresso btn-sm w-100 rounded-pill mt-1"
                      >
                        Pay {formatInr(order.totalInr)} with Card / Netbanking / Wallet
                      </button>
                    ) : (
                      <div className="small text-muted">
                        Free Razorpay Test/Live keys add karva mate <code>.env</code> ma <code>RAZORPAY_KEY_ID</code> &amp; <code>RAZORPAY_KEY_SECRET</code> nakho—tyarbaad Card &amp; Netbanking button auto-activate thase.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-5">
      <div className="container">
        <h1 className="display-5 fw-bold mb-4">Customer ID &amp; Checkout</h1>
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handlePlaceOrder}>
          <div className="row g-4">
            <div className="col-lg-7 d-grid gap-4">
              {/* Customer Identity */}
              <div className="surface-card p-4">
                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <UserCheck size={20} /> 1. Customer Identification
                </h5>

                {auth.customer ? (
                  <div className="alert alert-light border d-flex justify-content-between align-items-center mb-0">
                    <div>
                      <div className="fw-bold">{auth.customer.fullName}</div>
                      <div className="small text-muted">
                        Customer ID: <span className="font-mono-code fw-bold text-dark">{auth.customer.customerCode}</span> • {auth.customer.email} • {auth.customer.mobile}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="btn-group w-100 mb-3" role="group">
                      <button
                        type="button"
                        onClick={() => setCustomerMode('NEW_GUEST')}
                        className={`btn ${customerMode === 'NEW_GUEST' ? 'btn-espresso' : 'btn-outline-secondary'}`}
                      >
                        New / Instant Customer ID
                      </button>
                      <button
                        type="button"
                        onClick={() => setCustomerMode('EXISTING_ID')}
                        className={`btn ${customerMode === 'EXISTING_ID' ? 'btn-espresso' : 'btn-outline-secondary'}`}
                      >
                        I Have an AUR-CUST ID
                      </button>
                    </div>

                    {customerMode === 'EXISTING_ID' ? (
                      <div>
                        <label className="form-label small fw-semibold">Enter Your Customer ID</label>
                        <input
                          type="text"
                          className="form-control font-mono-code"
                          placeholder="e.g. AUR-CUST-00002"
                          required
                          value={customerCode}
                          onChange={(e) => setCustomerCode(e.target.value)}
                        />
                      </div>
                    ) : (
                      <div className="row g-3">
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">Full Name</label>
                          <input
                            type="text"
                            className="form-control"
                            required
                            value={guest.fullName}
                            onChange={(e) => setGuest({ ...guest, fullName: e.target.value })}
                          />
                        </div>
                        <div className="col-md-6">
                          <label className="form-label small fw-semibold">Mobile Number (for Greeting &amp; SMS)</label>
                          <input
                            type="tel"
                            className="form-control"
                            placeholder="+91 98765 43210"
                            required
                            value={guest.mobile}
                            onChange={(e) => setGuest({ ...guest, mobile: e.target.value })}
                          />
                        </div>
                        <div className="col-12">
                          <label className="form-label small fw-semibold">Email Address (for Bill &amp; Greeting)</label>
                          <input
                            type="email"
                            className="form-control"
                            required
                            value={guest.email}
                            onChange={(e) => setGuest({ ...guest, email: e.target.value })}
                          />
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Dining Mode */}
              <div className="surface-card p-4">
                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                  <CreditCard size={20} /> 2. Service Mode
                </h5>
                <div className="d-flex flex-wrap gap-2 mb-3">
                  {[
                    { id: 'DINE_IN', label: 'Dine-In Table' },
                    { id: 'PICKUP', label: 'Self Pickup' },
                    { id: 'DELIVERY', label: 'Home Delivery' }
                  ].map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => setDiningMode(m.id)}
                      className={`btn rounded-pill px-4 ${diningMode === m.id ? 'btn-espresso' : 'btn-outline-secondary'}`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {diningMode === 'DINE_IN' && (
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Table Number</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                    />
                  </div>
                )}

                {diningMode === 'DELIVERY' && (
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Full Delivery Address</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      required
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                    />
                  </div>
                )}

                <div>
                  <label className="form-label small fw-semibold">Barista Notes (Optional)</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Extra hot, serve tiramisu with coffee"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="col-lg-5">
              <div className="surface-card p-4">
                <h5 className="fw-bold mb-3">Order Review ({cart.length} items)</h5>
                <div className="d-grid gap-2 mb-3">
                  {cart.map((item, idx) => (
                    <div key={`${item.id}-${idx}`} className="d-flex justify-content-between small">
                      <span>
                        {item.quantity}x {item.name}
                      </span>
                      <span className="font-mono-code">{formatInr(item.priceInr * item.quantity)}</span>
                    </div>
                  ))}
                </div>
                <hr />
                <div className="d-flex justify-content-between small mb-1">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-mono-code">{formatInr(cartSubtotal)}</span>
                </div>
                <div className="d-flex justify-content-between small mb-1">
                  <span className="text-muted">GST ({gstRate}%)</span>
                  <span className="font-mono-code">{formatInr(estimatedGst)}</span>
                </div>
                {diningMode === 'DELIVERY' && (
                  <div className="d-flex justify-content-between small mb-1">
                    <span className="text-muted">Delivery Fee</span>
                    <span className="font-mono-code">{formatInr(estimatedDelivery)}</span>
                  </div>
                )}
                <hr />
                <div className="d-flex justify-content-between fw-bold fs-5 mb-4">
                  <span>Payable Total</span>
                  <span className="font-mono-code">{formatInr(estimatedTotal)}</span>
                </div>

                <button
                  type="submit"
                  disabled={loading || cart.length === 0}
                  className="btn btn-gold btn-lg w-100 rounded-pill fw-bold"
                >
                  {loading ? 'Creating Order...' : 'Place Order & Pay via UPI'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
