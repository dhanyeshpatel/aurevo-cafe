'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Plus, Check, Globe, Leaf, Flame, Thermometer } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { formatInr } from '@/lib/api';

export default function MenuCard({ item, eager = false }) {
  const { addToCart } = useShop();
  const [added, setAdded] = useState(false);

  const hasApprovedPrice = item.priceInr !== null && item.priceInr !== undefined && Number(item.priceInr) > 0;
  const isOrderable = hasApprovedPrice && Boolean(item.isAvailable) && Number(item.stockQty || 0) > 0;

  const handleQuickAdd = () => {
    if (!isOrderable) return;
    addToCart(item, 1, item.category === 'COFFEE_BEANS' ? 'Whole Bean' : 'Standard Craft');
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="menu-card h-100 d-flex flex-column">
      <Link href={`/menu/${item.slug}`} className="text-decoration-none">
        <div className="menu-card-img-wrap">
          <img
            src={item.imageUrl}
            alt={item.imageAlt || item.name}
            className="menu-card-img"
            loading={eager ? 'eager' : 'lazy'}
          />
          <span className="origin-pill d-inline-flex align-items-center gap-1">
            <Globe size={12} /> {item.originCountry}
          </span>
          {item.roastLevel && item.roastLevel !== 'N/A' && (
            <span className="roast-pill d-inline-flex align-items-center gap-1">
              <Flame size={12} /> {item.roastLevel}
            </span>
          )}
        </div>
      </Link>

      <div className="p-3 p-md-4 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-1">
          <span className="text-uppercase fw-semibold" style={{ fontSize: '0.72rem', color: '#8b5e34', letterSpacing: '0.08em' }}>
            {item.region || item.subcategory}
          </span>
          <div className="d-flex gap-1 align-items-center">
            {item.servingTemp && (
              <span className="badge rounded-pill text-bg-light border text-dark d-inline-flex align-items-center gap-1" style={{ fontSize: '0.68rem' }}>
                <Thermometer size={10} /> {item.servingTemp}
              </span>
            )}
            {item.isVeg && (
              <span className="badge rounded-pill text-bg-success bg-opacity-10 text-success border border-success border-opacity-25 d-inline-flex align-items-center gap-1">
                <Leaf size={11} /> Veg
              </span>
            )}
          </div>
        </div>

        <Link href={`/menu/${item.slug}`} className="text-decoration-none text-dark">
          <h5 className="fw-bold mb-0">{item.name}</h5>
        </Link>
        {item.localName && item.localName !== item.name && (
          <div className="small text-muted fst-italic mb-1">{item.localName}</div>
        )}

        <p className="small text-muted mb-2 mt-1">{item.shortDescription}</p>

        {item.category === 'COFFEE_BEANS' && (item.variety || item.processingMethod || item.growingRegion) && (
          <div className="small p-2 rounded-3 bg-light border mb-2 d-grid gap-1">
            {item.growingRegion && <div><strong>Growing Region:</strong> {item.growingRegion}</div>}
            {item.species && <div><strong>Species:</strong> {item.species}</div>}
            {item.variety && <div><strong>Variety:</strong> {item.variety}</div>}
            {item.processingMethod && <div><strong>Process:</strong> {item.processingMethod}</div>}
            {item.estateName && <div><strong>Estate:</strong> {item.estateName}</div>}
            {item.supplierName && <div><strong>Supplier:</strong> {item.supplierName}</div>}
            {item.certifications && <div><strong>Certifications:</strong> {item.certifications}</div>}
            {item.harvestDate && <div><strong>Harvest:</strong> {item.harvestDate}</div>}
          </div>
        )}

        <div className="ingredient-box mb-3">
          <div className="fw-semibold mb-1" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Ingredients Used:
          </div>
          <div>{item.ingredients}</div>
          {item.allergens && item.allergens !== 'None' && (
            <div className="mt-1 text-danger fw-medium" style={{ fontSize: '0.74rem' }}>
              Allergens: {item.allergens}
            </div>
          )}
        </div>

        <div className="mt-auto pt-2 border-top d-flex justify-content-between align-items-center gap-2">
          <div>
            {hasApprovedPrice ? (
              <>
                <div className="fw-bold fs-5 font-mono-code text-dark">{formatInr(item.priceInr)}</div>
                <div className="text-muted" style={{ fontSize: '0.74rem' }}>
                  {item.servingSize} • {item.stockQty > 0 && item.isAvailable ? `${item.stockQty} in stock` : 'Unavailable'}
                </div>
              </>
            ) : (
              <>
                <div className="fw-semibold small" style={{ color: '#8b5e34' }}>Price Pending Café Approval</div>
                <div className="text-muted" style={{ fontSize: '0.74rem' }}>{item.servingSize} • Preview only</div>
              </>
            )}
          </div>

          <div className="d-flex gap-2">
            <Link href={`/menu/${item.slug}`} className="btn btn-sm btn-outline-secondary rounded-pill px-3">
              Details
            </Link>
            <button
              type="button"
              disabled={!isOrderable}
              onClick={handleQuickAdd}
              className={`btn btn-sm rounded-pill px-3 d-inline-flex align-items-center gap-1 ${
                added ? 'btn-success' : 'btn-espresso'
              }`}
            >
              {added ? <Check size={15} /> : <Plus size={15} />}
              <span>{added ? 'Added' : isOrderable ? 'Add' : 'Soon'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
