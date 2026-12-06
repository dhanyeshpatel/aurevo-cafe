'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Globe, ExternalLink, Sprout, ShoppingBag } from 'lucide-react';
import { apiRequest, formatInr } from '@/lib/api';

export default function OriginDetailPage() {
  const { slug } = useParams();
  const [origin, setOrigin] = useState(null);
  const [error, setError] = useState('');
  const [backHref, setBackHref] = useState('/menu?category=COFFEE_BEANS&view=origins');

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem('aurevo_menu_qs');
      if (saved) setBackHref(`/menu?${saved}`);
    } catch {
      // ignore storage unavailability
    }
  }, []);

  useEffect(() => {
    if (!slug) return;
    apiRequest(`/origins/${slug}`)
      .then(setOrigin)
      .catch((err) => setError(err.message));
  }, [slug]);

  if (error) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error}</div>
        <Link href={backHref} className="btn btn-espresso">
          Back to Explore Origins
        </Link>
      </div>
    );
  }

  if (!origin) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" />
      </div>
    );
  }

  return (
    <div className="py-5">
      <div className="container">
        <Link
          href={backHref}
          className="btn btn-link text-dark text-decoration-none ps-0 mb-3 d-inline-flex align-items-center gap-2"
        >
          <ArrowLeft size={16} /> Back to Explore Origins
        </Link>

        <div className="row g-5 align-items-start">
          {origin.imageUrl && (
            <div className="col-lg-5">
              <div className="surface-card overflow-hidden">
                <img
                  src={origin.imageUrl}
                  alt={origin.imageAlt || `${origin.growingRegion}, ${origin.country}`}
                  className="img-fluid w-100"
                  style={{ maxHeight: '420px', objectFit: 'cover' }}
                />
              </div>
              {origin.imageCaption && (
                <div className="small text-muted fst-italic mt-2">{origin.imageCaption}</div>
              )}
              {origin.imageSource && (
                <div className="small text-muted mt-1">
                  <strong>Photo Source:</strong> {origin.imageSource}
                </div>
              )}
            </div>
          )}

          <div className={origin.imageUrl ? 'col-lg-7' : 'col-12'}>
            <div className="d-flex flex-wrap gap-2 mb-2">
              <span className="badge rounded-pill text-bg-secondary px-3 py-2">{origin.macroRegion}</span>
              <span className="badge rounded-pill text-bg-dark px-3 py-2 d-inline-flex align-items-center gap-1">
                <Globe size={13} /> {origin.country}
              </span>
              <span className="badge rounded-pill text-bg-light border text-dark px-3 py-2">
                {origin.icoMember ? 'ICO Exporting Member' : 'Non-ICO Specialty Origin'}
              </span>
            </div>

            <h1 className="display-5 fw-bold mb-1">{origin.growingRegion}</h1>
            {origin.localName && (
              <div className="h6 text-muted fst-italic mb-3">Local Name: {origin.localName}</div>
            )}

            <p className="lead text-muted mb-4">{origin.originStory}</p>

            <div className="row g-3 mb-4 small">
              <div className="col-sm-4">
                <div className="p-3 rounded-3 bg-white border h-100">
                  <div className="text-muted">Species</div>
                  <div className="fw-semibold">{origin.species}</div>
                </div>
              </div>
              <div className="col-sm-4">
                <div className="p-3 rounded-3 bg-white border h-100">
                  <div className="text-muted">Processing</div>
                  <div className="fw-semibold">{origin.processingMethods}</div>
                </div>
              </div>
              <div className="col-sm-4">
                <div className="p-3 rounded-3 bg-white border h-100">
                  <div className="text-muted">Elevation</div>
                  <div className="fw-semibold">{origin.elevationMasl || 'Highland terroir'}</div>
                </div>
              </div>
            </div>

            {origin.aliases && (
              <div className="small text-muted mb-3">
                <strong>Searchable Aliases:</strong> {origin.aliases}
              </div>
            )}

            <div className="p-3 rounded-3 bg-light border small mb-4">
              <strong>Verified Reference ({origin.verifiedDate}):</strong>{' '}
              <a href={origin.sourceUrl} target="_blank" rel="noreferrer" style={{ color: '#8b5e34' }}>
                {origin.sourceName} <ExternalLink size={12} />
              </a>
            </div>

            {/* Matching Shop Beans */}
            <div className="surface-card p-4 mb-4">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <ShoppingBag size={18} /> Matching Café Shop Beans
              </h5>
              {origin.matchingBeans && origin.matchingBeans.length > 0 ? (
                <div className="d-grid gap-3">
                  {origin.matchingBeans.map((b) => (
                    <div key={b.slug} className="d-flex flex-wrap justify-content-between align-items-center gap-2 p-3 border rounded-3">
                      <div>
                        <div className="fw-bold">{b.name}</div>
                        <div className="small text-muted">
                          {b.servingSize} • {b.isAvailable && b.stockQty > 0 ? `${b.stockQty} in stock` : 'Out of stock'}
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-3">
                        <span className="fw-bold font-mono-code">{b.priceInr ? formatInr(b.priceInr) : 'Pending'}</span>
                        <Link href={`/menu/${b.slug}`} className="btn btn-sm btn-gold rounded-pill px-3 fw-semibold">
                          View Product
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="small text-muted mb-0">
                  This researched origin is not currently stocked as a roast pack in Shop Beans. Only supplier-confirmed café SKUs appear for purchase.
                </p>
              )}
            </div>

            {/* Varieties Grown Here */}
            <div className="surface-card p-4">
              <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                <Sprout size={18} /> Varieties Cultivated Here ({origin.varieties.length})
              </h5>
              <div className="d-grid gap-3">
                {origin.varieties.map((v) => (
                  <div key={v.slug} className="p-3 rounded-3 border bg-light small">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="fw-bold fs-6">{v.name}</span>
                      <span className="badge text-bg-dark">{v.species}</span>
                    </div>
                    {v.lineage && <div className="text-muted mb-1"><strong>Lineage:</strong> {v.lineage}</div>}
                    <div className="mb-1">{v.notes}</div>
                    <div className="text-muted">
                      <strong>Source ({v.verifiedDate}):</strong>{' '}
                      <a href={v.sourceUrl} target="_blank" rel="noreferrer" style={{ color: '#8b5e34' }}>
                        {v.sourceName} <ExternalLink size={11} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
