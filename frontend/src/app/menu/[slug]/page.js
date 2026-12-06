'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Globe, Flame, Coffee, AlertTriangle, Check, ShoppingBag, Thermometer } from 'lucide-react';
import { apiRequest, formatInr } from '@/lib/api';
import { useShop } from '@/context/ShopContext';

export default function MenuDetailPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { addToCart } = useShop();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [milk, setMilk] = useState('Regular A2 Milk');
  const [sweetness, setSweetness] = useState('Natural / Standard');
  const [grind, setGrind] = useState('Whole Bean');
  const [added, setAdded] = useState(false);

  const [backHref, setBackHref] = useState('/menu');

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
    apiRequest(`/menu/${slug}`)
      .then((data) => {
        setItem(data);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border" />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="container py-5">
        <div className="alert alert-danger">{error || 'Item not found'}</div>
        <Link href={backHref} className="btn btn-espresso">Back to Menu</Link>
      </div>
    );
  }

  const hasApprovedPrice = item.priceInr !== null && item.priceInr !== undefined && Number(item.priceInr) > 0;
  const isOrderable = hasApprovedPrice && Boolean(item.isAvailable) && Number(item.stockQty || 0) > 0;

  const handleAdd = () => {
    if (!isOrderable) return;
    let customization = 'Standard Craft';
    if (item.category === 'COFFEE_BEANS') {
      customization = `Grind: ${grind}`;
    } else if (item.category === 'GLOBAL_COFFEE') {
      customization = `${milk} • ${sweetness}`;
    }
    addToCart(item, qty, customization);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="py-5">
      <div className="container">
        <Link href={backHref} className="btn btn-link text-dark text-decoration-none ps-0 mb-3 d-inline-flex align-items-center gap-2">
          <ArrowLeft size={16} /> Back to Catalog
        </Link>

        <div className="row g-5 align-items-start">
          <div className="col-lg-6">
            <div className="surface-card overflow-hidden">
              <img
                src={item.imageUrl}
                alt={item.imageAlt || item.name}
                className="img-fluid w-100"
                style={{ maxHeight: '480px', objectFit: 'cover' }}
              />
            </div>
            {item.imageSource && (
              <div className="small text-muted mt-2">
                <strong>Image Source:</strong> {item.imageSource}
              </div>
            )}
          </div>

          <div className="col-lg-6">
            <div className="d-flex flex-wrap gap-2 mb-2">
              {item.region && (
                <span className="badge rounded-pill text-bg-secondary px-3 py-2">{item.region}</span>
              )}
              <span className="badge rounded-pill text-bg-dark px-3 py-2 d-inline-flex align-items-center gap-1">
                <Globe size={13} /> {item.originCountry}
              </span>
              {item.servingTemp && (
                <span className="badge rounded-pill text-bg-light border text-dark px-3 py-2 d-inline-flex align-items-center gap-1">
                  <Thermometer size={13} /> {item.servingTemp}
                </span>
              )}
              {item.roastLevel !== 'N/A' && (
                <span className="badge rounded-pill text-bg-warning px-3 py-2 d-inline-flex align-items-center gap-1">
                  <Flame size={13} /> {item.roastLevel} Roast
                </span>
              )}
              <span className="badge rounded-pill text-bg-light border text-dark px-3 py-2">
                {item.servingSize}
              </span>
            </div>

            <h1 className="display-5 fw-bold mb-1">{item.name}</h1>
            {item.localName && item.localName !== item.name && (
              <div className="h6 text-muted fst-italic mb-2">Local Name: {item.localName}</div>
            )}
            <p className="lead text-muted mb-3">{item.shortDescription}</p>

            {hasApprovedPrice ? (
              <div className="h2 fw-bold font-mono-code mb-3">{formatInr(item.priceInr)}</div>
            ) : (
              <div className="alert alert-secondary py-2 mb-3 small">
                <strong>Awaiting Café Pricing &amp; Availability:</strong> This global coffee preparation is part of our verified world catalog and is not yet open for online ordering until the café approves its INR price and stock.
              </div>
            )}

            {item.category === 'COFFEE_BEANS' && (item.growingRegion || item.variety || item.processingMethod) && (
              <div className="p-3 rounded-3 bg-light border mb-3 small d-grid gap-1">
                <div className="fw-bold text-uppercase mb-1" style={{ fontSize: '0.74rem', color: '#8b5e34' }}>
                  Bean Origin &amp; Specification
                </div>
                {item.growingRegion && <div><strong>Growing Region:</strong> {item.growingRegion}</div>}
                {item.species && <div><strong>Species:</strong> {item.species}</div>}
                {item.variety && <div><strong>Variety:</strong> {item.variety}</div>}
                {item.processingMethod && <div><strong>Processing Method:</strong> {item.processingMethod}</div>}
                {item.packWeightGrams && <div><strong>Pack Weight:</strong> {item.packWeightGrams}g</div>}
                {item.estateName && <div><strong>Estate:</strong> {item.estateName}</div>}
                {item.supplierName && <div><strong>Supplier:</strong> {item.supplierName}</div>}
                {item.certifications && <div><strong>Certifications:</strong> {item.certifications}</div>}
                {item.harvestDate && <div><strong>Harvest Date:</strong> {item.harvestDate}</div>}
                <div className="mt-1">
                  <Link href="/menu?category=COFFEE_BEANS&view=origins" style={{ color: '#8b5e34' }}>
                    Explore All Coffee Origins &amp; Varieties &rarr;
                  </Link>
                </div>
              </div>
            )}

            {item.recipeDifference && (
              <div className="p-3 rounded-3 bg-white border mb-3 small">
                <div className="fw-bold text-uppercase mb-1" style={{ fontSize: '0.74rem', color: '#8b5e34' }}>
                  What Makes This Recipe Distinct
                </div>
                <div>{item.recipeDifference}</div>
              </div>
            )}

            <div className="ingredient-box mb-3 p-3">
              <div className="fw-bold mb-1">Exact Ingredients Used</div>
              <div>{item.ingredients}</div>
            </div>

            <div className="row g-2 mb-3 small">
              <div className="col-sm-6">
                <div className="p-3 rounded-3 bg-white border">
                  <div className="text-muted">Tasting Notes</div>
                  <div className="fw-semibold">{item.tastingNotes}</div>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="p-3 rounded-3 bg-white border">
                  <div className="text-muted">Brew / Preparation</div>
                  <div className="fw-semibold d-flex align-items-center gap-1">
                    <Coffee size={14} /> {item.brewingMethod || item.subcategory}
                  </div>
                </div>
              </div>
            </div>

            {item.aliases && (
              <div className="small text-muted mb-3">
                <strong>Also Known As / Aliases:</strong> {item.aliases}
              </div>
            )}

            {item.allergens && item.allergens !== 'None' && (
              <div className="alert alert-warning d-flex align-items-center gap-2 py-2 small">
                <AlertTriangle size={16} />
                <span><strong>Allergen Notice:</strong> {item.allergens}</span>
              </div>
            )}

            {/* Customizations */}
            <div className="surface-card p-4 mb-4">
              <h6 className="fw-bold mb-3">Customize Your Order</h6>
              {item.category === 'COFFEE_BEANS' ? (
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Select Grind Size</label>
                  <select className="form-select" value={grind} onChange={(e) => setGrind(e.target.value)}>
                    <option>Whole Bean</option>
                    <option>Espresso Fine Grind</option>
                    <option>Moka Pot Medium-Fine</option>
                    <option>V60 / Pour Over Medium</option>
                    <option>French Press / Cold Brew Coarse</option>
                    <option>South Indian Brass Filter</option>
                  </select>
                </div>
              ) : item.category === 'GLOBAL_COFFEE' ? (
                <div className="row g-3 mb-3">
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">Milk / Base Choice</label>
                    <select className="form-select" value={milk} onChange={(e) => setMilk(e.target.value)}>
                      <option>Regular A2 Milk</option>
                      <option>Oat Barista Milk</option>
                      <option>Almond Milk</option>
                      <option>Black / No Milk</option>
                    </select>
                  </div>
                  <div className="col-sm-6">
                    <label className="form-label small fw-semibold">Sweetness &amp; Strength</label>
                    <select className="form-select" value={sweetness} onChange={(e) => setSweetness(e.target.value)}>
                      <option>Natural / Standard</option>
                      <option>Unsweetened</option>
                      <option>Organic Jaggery Touch</option>
                      <option>Extra Espresso Shot</option>
                    </select>
                  </div>
                </div>
              ) : (
                <p className="small text-muted mb-3">Freshly warmed &amp; plated before serving.</p>
              )}

              <div className="d-flex flex-wrap align-items-center gap-3">
                <div className="input-group" style={{ width: '130px' }}>
                  <button className="btn btn-outline-secondary" type="button" disabled={!isOrderable} onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
                  <input type="text" className="form-control text-center fw-bold" value={qty} readOnly />
                  <button className="btn btn-outline-secondary" type="button" disabled={!isOrderable} onClick={() => setQty((q) => Math.min(item.stockQty || 20, q + 1))}>+</button>
                </div>

                <button
                  type="button"
                  disabled={!isOrderable}
                  onClick={handleAdd}
                  className={`btn btn-lg rounded-pill px-4 flex-grow-1 d-inline-flex align-items-center justify-content-center gap-2 ${
                    added ? 'btn-success' : 'btn-espresso'
                  }`}
                >
                  {added ? <Check size={18} /> : <ShoppingBag size={18} />}
                  <span>{added ? 'Added to Cart' : isOrderable ? 'Add to Cart' : 'Not Yet Orderable'}</span>
                </button>

                <button
                  type="button"
                  disabled={!isOrderable}
                  onClick={() => {
                    handleAdd();
                    router.push('/cart');
                  }}
                  className="btn btn-gold btn-lg rounded-pill px-4"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
