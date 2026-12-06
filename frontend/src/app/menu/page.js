'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Leaf, SlidersHorizontal } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import MenuCard from '@/components/MenuCard';

function MenuContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') || 'ALL';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState(initialCat);
  const [origin, setOrigin] = useState('ALL');
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    apiRequest('/menu')
      .then((data) => {
        setItems(data);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const origins = useMemo(() => {
    const set = new Set(items.map((i) => i.originCountry));
    return ['ALL', ...Array.from(set).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== 'ALL' && item.category !== category) return false;
      if (origin !== 'ALL' && item.originCountry !== origin) return false;
      if (vegOnly && !item.isVeg) return false;
      if (q) {
        const haystack = `${item.name} ${item.originCountry} ${item.ingredients} ${item.tastingNotes} ${item.subcategory}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [items, category, origin, vegOnly, search]);

  const tabs = [
    { key: 'ALL', label: 'All Offerings' },
    { key: 'GLOBAL_COFFEE', label: 'Global Coffees' },
    { key: 'COFFEE_BEANS', label: 'Coffee Beans' },
    { key: 'FOOD_PAIRING', label: 'Food & Bakery' }
  ];

  return (
    <div className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <span className="text-uppercase small fw-bold" style={{ color: '#8b5e34', letterSpacing: '0.14em' }}>
            Traceable Craft Catalog
          </span>
          <h1 className="display-4 fw-bold">Global Coffees, Beans &amp; Pairings</h1>
          <p className="text-muted mx-auto" style={{ maxWidth: '640px' }}>
            Every cup, whole-bean pack, and freshly baked pairing lists its country of origin, roast profile,
            and complete ingredients used inside.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="surface-card p-3 p-md-4 mb-4">
          <div className="d-flex flex-wrap gap-2 mb-3">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCategory(tab.key)}
                className={`btn rounded-pill px-4 ${
                  category === tab.key ? 'btn-espresso' : 'btn-outline-secondary'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="row g-3 align-items-center">
            <div className="col-md-5">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <Search size={16} />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search coffee, bean, or ingredient (e.g. saffron, oat, pistachio)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-4">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <SlidersHorizontal size={16} />
                </span>
                <select
                  className="form-select"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                >
                  {origins.map((o) => (
                    <option key={o} value={o}>
                      {o === 'ALL' ? 'All Origins / Countries' : o}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="col-md-3">
              <button
                type="button"
                onClick={() => setVegOnly((v) => !v)}
                className={`btn w-100 d-flex align-items-center justify-content-center gap-2 ${
                  vegOnly ? 'btn-success' : 'btn-outline-success'
                }`}
              >
                <Leaf size={16} />
                <span>Pure Veg Only</span>
              </button>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-dark" role="status" />
            <p className="mt-2 text-muted">Loading global roastery catalog...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="surface-card p-5 text-center">
            <h5>No creations match your filters</h5>
            <p className="text-muted mb-3">Try clearing your search or selecting All Origins.</p>
            <button
              type="button"
              className="btn btn-espresso rounded-pill px-4"
              onClick={() => {
                setCategory('ALL');
                setOrigin('ALL');
                setSearch('');
                setVegOnly(false);
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filtered.map((item) => (
              <div className="col-md-6 col-lg-4" key={item.id}>
                <MenuCard item={item} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function MenuPage() {
  return (
    <Suspense fallback={<div className="container py-5 text-center">Loading menu...</div>}>
      <MenuContent />
    </Suspense>
  );
}
