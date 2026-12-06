'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { apiRequest, formatInr } from '@/lib/api';

export default function CartPage() {
  const { cart, cartSubtotal, updateCartQuantity, removeFromCart } = useShop();
  const [settings, setSettings] = useState({ gstRatePercent: 5, deliveryFeeInr: 45 });

  useEffect(() => {
    apiRequest('/settings/public').then(setSettings).catch(() => {});
  }, []);

  const round2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
  const gst = round2((cartSubtotal * Number(settings.gstRatePercent || 5)) / 100);
  const cgst = round2(gst / 2);
  const sgst = round2(gst - cgst);
  const total = round2(cartSubtotal + cgst + sgst);

  if (cart.length === 0) {
    return (
      <div className="container py-5 text-center">
        <div className="surface-card p-5 mx-auto" style={{ maxWidth: '520px' }}>
          <ShoppingBag size={42} className="text-muted mb-3" />
          <h2 className="fw-bold">Your Brew Bag is Empty</h2>
          <p className="text-muted mb-4">
            Discover global single-origin coffees, whole beans, and French bakery pairings.
          </p>
          <Link href="/menu" className="btn btn-espresso rounded-pill px-4 py-2">
            Explore Global Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-5">
      <div className="container">
        <h1 className="display-5 fw-bold mb-4">Your Order Cart</h1>
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="surface-card p-3 p-md-4 d-grid gap-3">
              {cart.map((item, idx) => (
                <div key={`${item.id}-${idx}`} className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 pb-3 border-bottom">
                  <div className="d-flex align-items-center gap-3">
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="rounded-3"
                      style={{ width: '78px', height: '78px', objectFit: 'cover' }}
                    />
                    <div>
                      <div className="fw-bold">{item.name}</div>
                      <div className="small text-muted">{item.originCountry} • {item.servingSize}</div>
                      {item.customization && (
                        <div className="small" style={{ color: '#8b5e34' }}>{item.customization}</div>
                      )}
                      <div className="small fw-semibold font-mono-code mt-1">{formatInr(item.priceInr)}</div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <div className="input-group input-group-sm" style={{ width: '110px' }}>
                      <button className="btn btn-outline-secondary" type="button" onClick={() => updateCartQuantity(idx, -1)}>-</button>
                      <input type="text" className="form-control text-center fw-bold" value={item.quantity} readOnly />
                      <button className="btn btn-outline-secondary" type="button" onClick={() => updateCartQuantity(idx, 1)}>+</button>
                    </div>

                    <div className="fw-bold font-mono-code" style={{ minWidth: '88px', textAlign: 'right' }}>
                      {formatInr(item.priceInr * item.quantity)}
                    </div>

                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => removeFromCart(idx)}
                      aria-label="Remove item"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="surface-card p-4">
              <h5 className="fw-bold mb-3">Bill Summary</h5>
              <div className="d-flex justify-content-between small mb-2">
                <span className="text-muted">Items Subtotal</span>
                <span className="font-mono-code">{formatInr(cartSubtotal)}</span>
              </div>
              <div className="d-flex justify-content-between small mb-2">
                <span className="text-muted">CGST ({Number(settings.gstRatePercent || 5) / 2}%)</span>
                <span className="font-mono-code">{formatInr(cgst)}</span>
              </div>
              <div className="d-flex justify-content-between small mb-3">
                <span className="text-muted">SGST ({Number(settings.gstRatePercent || 5) / 2}%)</span>
                <span className="font-mono-code">{formatInr(sgst)}</span>
              </div>
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5 mb-4">
                <span>Estimated Total</span>
                <span className="font-mono-code">{formatInr(total)}</span>
              </div>
              <Link href="/checkout" className="btn btn-gold btn-lg w-100 rounded-pill d-flex align-items-center justify-content-center gap-2">
                <span>Proceed to Customer ID &amp; Pay</span>
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
