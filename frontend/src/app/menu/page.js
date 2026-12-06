'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, Leaf, SlidersHorizontal, Globe, Compass, ShoppingBag, ExternalLink, Sprout } from 'lucide-react';
import { apiRequest, formatInr } from '@/lib/api';
import MenuCard from '@/components/MenuCard';

function MenuContent() {
  const searchParams = useSearchParams();
  const initialCat = searchParams.get('category') || 'ALL';
  const initialView = searchParams.get('view') === 'origins' ? 'ORIGINS' : 'SHOP';

  const [items, setItems] = useState([]);
  const [originData, setOriginData] = useState({ counts: null, origins: [], varieties: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState(initialCat);
  const [beansView, setBeansView] = useState(initialView);
  const [region, setRegion] = useState('ALL');
  const [varietyFilter, setVarietyFilter] = useState('ALL');
  const [servingTemp, setServingTemp] = useState('ALL');
  const [vegOnly, setVegOnly] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([apiRequest('/menu'), apiRequest('/origins')])
      .then(([menuList, originsRes]) => {
        setItems(menuList);
        setOriginData(originsRes);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const regions = useMemo(() => {
    const sourceList =
      category === 'COFFEE_BEANS' && beansView === 'ORIGINS'
        ? originData.origins.map((o) => o.macroRegion)
        : items.map((i) => i.region);
    const set = new Set(sourceList.filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [items, originData.origins, category, beansView]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (category !== 'ALL' && item.category !== category) return false;
      if (category === 'COFFEE_BEANS' && beansView === 'SHOP') {
        const purchasable = item.priceInr != null && Number(item.priceInr) > 0 && item.isAvailable && item.stockQty > 0;
        if (!purchasable) return false;
      }
      if (region !== 'ALL' && item.region !== region) return false;
      if (servingTemp !== 'ALL') {
        const t = (item.servingTemp || '').toLowerCase();
        if (!t.includes(servingTemp.toLowerCase())) return false;
      }
      if (vegOnly && !item.isVeg) return false;
      if (q) {
        const haystack = `${item.name} ${item.localName || ''} ${item.aliases || ''} ${item.originCountry} ${item.growingRegion || ''} ${item.variety || ''} ${item.region || ''} ${item.ingredients} ${item.tastingNotes} ${item.subcategory}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [items, category, beansView, region, servingTemp, vegOnly, search]);

  const filteredOrigins = useMemo(() => {
    const q = search.trim().toLowerCase();
    return originData.origins.filter((o) => {
      if (region !== 'ALL' && o.macroRegion !== region) return false;
      if (varietyFilter !== 'ALL' && !o.varieties.some((v) => v.slug === varietyFilter)) return false;
      if (q) {
        const varNames = o.varieties.map((v) => `${v.name} ${v.aliases || ''}`).join(' ');
        const haystack = `${o.country} ${o.growingRegion} ${o.macroRegion} ${o.localName || ''} ${o.aliases || ''} ${o.species} ${o.processingMethods} ${varNames}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [originData.origins, region, varietyFilter, search]);

  const tabs = [
    { key: 'ALL', label: 'All Offerings' },
    { key: 'GLOBAL_COFFEE', label: 'World Coffees' },
    { key: 'COFFEE_BEANS', label: 'Coffee Beans' },
    { key: 'FOOD_PAIRING', label: 'Food & Bakery' }
  ];

  const isExploreOrigins = category === 'COFFEE_BEANS' && beansView === 'ORIGINS';

  return (
    <div className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <span className="text-uppercase small fw-bold" style={{ color: '#8b5e34', letterSpacing: '0.14em' }}>
            Traceable Craft Catalog
          </span>
          <h1 className="display-4 fw-bold">World Coffees, Beans &amp; Origins</h1>
          <p className="text-muted mx-auto" style={{ maxWidth: '700px' }}>
            Browse café drinks, shop single-origin roast packs, or explore documented global growing regions and World Coffee Research varieties.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="surface-card p-3 p-md-4 mb-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
            <div className="d-flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setCategory(tab.key);
                    setRegion('ALL');
                  }}
                  className={`btn rounded-pill px-4 ${
                    category === tab.key ? 'btn-espresso' : 'btn-outline-secondary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {category === 'COFFEE_BEANS' && (
              <div className="btn-group" role="group" aria-label="Beans view switcher">
                <button
                  type="button"
                  onClick={() => {
                    setBeansView('SHOP');
                    setRegion('ALL');
                  }}
                  className={`btn d-inline-flex align-items-center gap-2 ${
                    beansView === 'SHOP' ? 'btn-gold fw-bold' : 'btn-outline-dark'
                  }`}
                >
                  <ShoppingBag size={15} /> Shop Beans
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBeansView('ORIGINS');
                    setRegion('ALL');
                  }}
                  className={`btn d-inline-flex align-items-center gap-2 ${
                    beansView === 'ORIGINS' ? 'btn-gold fw-bold' : 'btn-outline-dark'
                  }`}
                >
                  <Compass size={15} /> Explore Origins
                </button>
              </div>
            )}
          </div>

          <div className="row g-3 align-items-center">
            <div className="col-lg-4">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <Search size={16} />
                </span>
                <input
                  type="text"
                  className="form-control"
                  placeholder={
                    isExploreOrigins
                      ? 'Search country, region, local name, alias, or variety...'
                      : 'Search drink, bean, local name, alias, or ingredient...'
                  }
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="col-md-4 col-lg-3">
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <Globe size={16} />
                </span>
                <select
                  className="form-select"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                >
                  {regions.map((r) => (
                    <option key={r} value={r}>
                      {r === 'ALL' ? 'All World Regions' : r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isExploreOrigins ? (
              <div className="col-md-5 col-lg-5">
                <div className="input-group">
                  <span className="input-group-text bg-white">
                    <Sprout size={16} />
                  </span>
                  <select
                    className="form-select"
                    value={varietyFilter}
                    onChange={(e) => setVarietyFilter(e.target.value)}
                  >
                    <option value="ALL">All Varieties (WCR &amp; CCRI)</option>
                    {originData.varieties.map((v) => (
                      <option key={v.slug} value={v.slug}>
                        {v.name} ({v.species})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <>
                <div className="col-md-4 col-lg-3">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <SlidersHorizontal size={16} />
                    </span>
                    <select
                      className="form-select"
                      value={servingTemp}
                      onChange={(e) => setServingTemp(e.target.value)}
                    >
                      <option value="ALL">Hot &amp; Iced</option>
                      <option value="Hot">Hot</option>
                      <option value="Iced">Iced</option>
                    </select>
                  </div>
                </div>

                <div className="col-md-4 col-lg-2">
                  <button
                    type="button"
                    onClick={() => setVegOnly((v) => !v)}
                    className={`btn w-100 d-flex align-items-center justify-content-center gap-2 ${
                      vegOnly ? 'btn-success' : 'btn-outline-success'
                    }`}
                  >
                    <Leaf size={16} />
                    <span>Veg</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-dark" role="status" />
            <p className="mt-2 text-muted">Loading global roastery catalog...</p>
          </div>
        ) : isExploreOrigins ? (
          <>
            {originData.counts && (
              <div className="row g-3 mb-4">
                <div className="col-6 col-md-3">
                  <div className="surface-card p-3 text-center">
                    <div className="h4 fw-bold font-mono-code mb-0">{originData.counts.producingCountries}</div>
                    <div className="small text-muted">Producing Countries &amp; Territories</div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="surface-card p-3 text-center">
                    <div className="h4 fw-bold font-mono-code mb-0">{originData.counts.originProfiles}</div>
                    <div className="small text-muted">Origin Region Profiles</div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="surface-card p-3 text-center">
                    <div className="h4 fw-bold font-mono-code mb-0">{originData.counts.varieties}</div>
                    <div className="small text-muted">Verified Coffee Varieties</div>
                  </div>
                </div>
                <div className="col-6 col-md-3">
                  <div className="surface-card p-3 text-center">
                    <div className="h4 fw-bold font-mono-code mb-0">{originData.counts.purchasableBeanSkus}</div>
                    <div className="small text-muted">Stocked Shop Bean SKUs</div>
                  </div>
                </div>
              </div>
            )}

            <div className="row g-4">
              {filteredOrigins.map((origin) => (
                <div className="col-md-6 col-lg-4" key={origin.slug}>
                  <div className="menu-card h-100 d-flex flex-column">
                    {origin.imageUrl && (
                      <Link href={`/origins/${origin.slug}`} className="text-decoration-none">
                        <div className="menu-card-img-wrap">
                          <img
                            src={origin.imageUrl}
                            alt={origin.imageAlt || `${origin.growingRegion}, ${origin.country}`}
                            className="menu-card-img"
                            loading="lazy"
                          />
                          <span className="origin-pill">{origin.country}</span>
                        </div>
                      </Link>
                    )}

                    <div className="p-3 p-md-4 d-flex flex-column flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center gap-2 mb-1">
                        <span className="text-uppercase fw-semibold" style={{ fontSize: '0.72rem', color: '#8b5e34', letterSpacing: '0.08em' }}>
                          {origin.macroRegion}
                        </span>
                        <span className={`badge rounded-pill ${origin.icoMember ? 'text-bg-dark' : 'text-bg-secondary'}`} style={{ fontSize: '0.68rem' }}>
                          {origin.icoMember ? 'ICO Exporting Member' : 'Non-ICO Specialty Origin'}
                        </span>
                      </div>

                      {origin.imageCaption && (
                        <div className="text-muted fst-italic mb-2" style={{ fontSize: '0.72rem' }}>
                          {origin.imageCaption}
                        </div>
                      )}

                      <Link href={`/origins/${origin.slug}`} className="text-decoration-none text-dark">
                        <h5 className="fw-bold mb-0">{origin.growingRegion}</h5>
                      </Link>
                      <div className="small fw-semibold text-muted mb-1">
                        {origin.country} {origin.localName ? `• ${origin.localName}` : ''}
                      </div>

                      <p className="small text-muted mb-2">{origin.originStory}</p>

                      <div className="small p-2 rounded-3 bg-light border mb-2 d-grid gap-1">
                        <div><strong>Species:</strong> {origin.species}</div>
                        <div><strong>Processing:</strong> {origin.processingMethods}</div>
                        {origin.elevationMasl && <div><strong>Elevation:</strong> {origin.elevationMasl}</div>}
                        <div>
                          <strong>Varieties:</strong>{' '}
                          {origin.varieties.map((v) => v.name).join(', ')}
                        </div>
                      </div>

                      <div className="small text-muted mb-3">
                        <strong>Source ({origin.verifiedDate}):</strong>{' '}
                        <a href={origin.sourceUrl} target="_blank" rel="noreferrer" className="text-decoration-none" style={{ color: '#8b5e34' }}>
                          {origin.sourceName} <ExternalLink size={11} />
                        </a>
                      </div>

                      <div className="mt-auto pt-2 border-top d-flex flex-wrap justify-content-between align-items-center gap-2">
                        <Link href={`/origins/${origin.slug}`} className="btn btn-sm btn-outline-dark rounded-pill px-3">
                          Origin Story &amp; Varieties
                        </Link>
                        {origin.matchingBeans && origin.matchingBeans.length > 0 ? (
                          <Link
                            href={`/menu/${origin.matchingBeans[0].slug}`}
                            className="btn btn-sm btn-gold rounded-pill px-3 fw-semibold"
                          >
                            Shop ({formatInr(origin.matchingBeans[0].priceInr)})
                          </Link>
                        ) : (
                          <span className="small text-muted">Reference Only</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : filteredItems.length === 0 ? (
          <div className="surface-card p-5 text-center">
            <h5>No creations match your filters</h5>
            <p className="text-muted mb-3">Try clearing your search or selecting All World Regions.</p>
            <button
              type="button"
              className="btn btn-espresso rounded-pill px-4"
              onClick={() => {
                setCategory('ALL');
                setRegion('ALL');
                setServingTemp('ALL');
                setSearch('');
                setVegOnly(false);
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="row g-4">
            {filteredItems.map((item) => (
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
