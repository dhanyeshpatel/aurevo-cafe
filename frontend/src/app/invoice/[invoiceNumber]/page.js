'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Printer, MessageSquareHeart, FileDown } from 'lucide-react';
import { apiRequest, formatInr } from '@/lib/api';
import { useShop } from '@/context/ShopContext';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';

export default function InvoicePage() {
  const { invoiceNumber } = useParams();
  const { auth, hydrated } = useShop();
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState('');
  const [pdfError, setPdfError] = useState('');
  const [loadingPdf, setLoadingPdf] = useState(false);

  useEffect(() => {
    if (!hydrated || !invoiceNumber) return;
    if (!auth.token) {
      setError('Authentication required: please sign in as the invoice owner or Admin to view this tax invoice.');
      return;
    }
    apiRequest(`/invoices/${invoiceNumber}`, { token: auth.token })
      .then((data) => {
        setInvoice(data);
        setError('');
      })
      .catch((err) => {
        setInvoice(null);
        setError(err.message);
      });
  }, [invoiceNumber, auth.token, hydrated]);

  const handleOpenPdf = async () => {
    if (!auth.token || !invoiceNumber) return;
    setLoadingPdf(true);
    setPdfError('');
    try {
      const res = await fetch(`${API_BASE}/invoices/${invoiceNumber}/pdf`, {
        headers: { Authorization: `Bearer ${auth.token}` }
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `Unable to open PDF (${res.status})`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setPdfError(err.message);
    } finally {
      setLoadingPdf(false);
    }
  };

  if (error) {
    return (
      <div className="container py-5" style={{ maxWidth: '640px' }}>
        <div className="alert alert-danger">
          <div className="fw-bold mb-1">Invoice Access Restricted</div>
          <div>{error}</div>
        </div>
        <Link href="/orders" className="btn btn-espresso rounded-pill px-4">
          Go to Customer ID Sign In
        </Link>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" />
      </div>
    );
  }

  return (
    <div className="py-5">
      <div className="container" style={{ maxWidth: '840px' }}>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3 no-print">
          <Link href="/orders" className="btn btn-outline-secondary rounded-pill btn-sm px-3">
            &larr; Back to Orders
          </Link>
          <div className="d-flex flex-wrap gap-2">
            <Link
              href={`/feedback?order=${invoice.orderCode}`}
              className="btn btn-gold rounded-pill btn-sm px-3 d-inline-flex align-items-center gap-1"
            >
              <MessageSquareHeart size={15} /> Leave Feedback
            </Link>
            <button
              type="button"
              disabled={loadingPdf}
              onClick={handleOpenPdf}
              className="btn btn-outline-dark rounded-pill btn-sm px-3 d-inline-flex align-items-center gap-1"
            >
              <FileDown size={15} /> {loadingPdf ? 'Generating PDF...' : 'Open Invoice PDF'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-espresso rounded-pill btn-sm px-3 d-inline-flex align-items-center gap-1"
            >
              <Printer size={15} /> Print Page
            </button>
          </div>
        </div>

        {pdfError && <div className="alert alert-danger small no-print">{pdfError}</div>}

        <div className="surface-card invoice-sheet p-4 p-md-5">
          <div className="d-flex flex-column flex-md-row justify-content-between border-bottom pb-4 mb-4">
            <div>
              <h2 className="fw-bold mb-1" style={{ letterSpacing: '0.1em' }}>{invoice.cafeName}</h2>
              <div className="small text-muted">{invoice.cafeAddress}</div>
              <div className="small text-muted">GSTIN: <span className="font-mono-code">{invoice.gstin}</span></div>
              <div className="small text-muted">{invoice.cafePhone} • {invoice.cafeEmail}</div>
            </div>

            <div className="text-md-end mt-3 mt-md-0">
              <div className="text-uppercase small fw-bold text-muted">Official Tax Invoice</div>
              <div className="h4 fw-bold font-mono-code text-dark mb-1">{invoice.invoiceNumber}</div>
              <div className="small text-muted">Order: <span className="font-mono-code">{invoice.orderCode}</span></div>
              <div className="small text-muted">
                Date: {new Date(invoice.issuedAt).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          <div className="row g-3 mb-4 small">
            <div className="col-md-6">
              <div className="p-3 rounded-3 bg-light">
                <div className="text-uppercase fw-bold text-muted mb-1" style={{ fontSize: '0.72rem' }}>Billed To</div>
                <div className="fw-bold">{invoice.customerName}</div>
                <div className="font-mono-code">Customer ID: {invoice.customerCode}</div>
                <div>{invoice.customerEmail}</div>
                <div>{invoice.customerMobile}</div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="p-3 rounded-3 bg-light">
                <div className="text-uppercase fw-bold text-muted mb-1" style={{ fontSize: '0.72rem' }}>Payment Verification</div>
                <div>Mode: <strong>{invoice.diningMode}</strong></div>
                <div>Ref / UTR: <span className="font-mono-code fw-bold">{invoice.paymentReference}</span></div>
                <div className="text-success fw-bold mt-1">Status: PAID &amp; VERIFIED</div>
              </div>
            </div>
          </div>

          <div className="table-responsive mb-4">
            <table className="table align-middle">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Item &amp; Craft</th>
                  <th className="text-center">Qty</th>
                  <th className="text-end">Unit Price</th>
                  <th className="text-end">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((item, idx) => (
                  <tr key={item.id}>
                    <td>{idx + 1}</td>
                    <td>
                      <div className="fw-semibold">{item.itemName}</div>
                      {item.customization && <div className="small text-muted">{item.customization}</div>}
                    </td>
                    <td className="text-center">{item.quantity}</td>
                    <td className="text-end font-mono-code">{formatInr(item.unitPriceInr)}</td>
                    <td className="text-end font-mono-code fw-semibold">{formatInr(item.lineTotalInr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="row justify-content-end">
            <div className="col-md-5">
              <div className="d-flex justify-content-between small mb-1">
                <span>Taxable Subtotal</span>
                <span className="font-mono-code">{formatInr(invoice.subtotalInr)}</span>
              </div>
              <div className="d-flex justify-content-between small mb-1">
                <span>CGST (2.5%)</span>
                <span className="font-mono-code">{formatInr(invoice.cgstInr)}</span>
              </div>
              <div className="d-flex justify-content-between small mb-1">
                <span>SGST (2.5%)</span>
                <span className="font-mono-code">{formatInr(invoice.sgstInr)}</span>
              </div>
              {Number(invoice.deliveryFeeInr) > 0 && (
                <div className="d-flex justify-content-between small mb-1">
                  <span>Delivery Fee</span>
                  <span className="font-mono-code">{formatInr(invoice.deliveryFeeInr)}</span>
                </div>
              )}
              <hr />
              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>Grand Total</span>
                <span className="font-mono-code">{formatInr(invoice.grandTotalInr)}</span>
              </div>
            </div>
          </div>

          <div className="text-center mt-5 pt-3 border-top small text-muted">
            Thank you for brewing with AUREVO CAFE! This is a computer-generated official GST invoice.
          </div>
        </div>
      </div>
    </div>
  );
}
