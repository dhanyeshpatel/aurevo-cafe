'use client';

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  Leaf,
  SlidersHorizontal,
  Globe,
  Compass,
  ShoppingBag,
  ExternalLink,
  Sprout,
  RotateCcw,
  Flame,
  Coffee,
  PackageCheck
} from 'lucide-react';
import { apiRequest, formatInr } from '@/lib/api';
import MenuCard from '@/components/MenuCard';

const PAGE_SIZE = 12;
const STORAGE_KEY = 'aurevo_menu_qs';

function foldAccents(value) {
  if (!value) return '';
  return String(value)
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function MenuContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [items, setItems] = useState([]);
  const [originData, setOriginData] = useState({ counts: null, origins: [], varieties: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState(() => searchParams.get('category') || 'ALL');
  const [beansView, setBeansView] = useState(() => (searchParams.get('view') === 'origins' ? 'ORIGINS' : 'SHOP'));
  const [region, setRegion] = useState(() => searchParams.get('region') || 'ALL');
  const [originCountry, setOriginCountry] = useState(() => searchParams.get('origin') || 'ALL');
  const [servingTemp, setServingTemp] = useState(() => searchParams.get('temp') || 'ALL');
  const [preparation, setPreparation] = useState(() => searchParams.get('prep') || 'ALL');
  const [roast, setRoast] = useState(() => searchParams.get('roast') || 'ALL');
  const [grind, setGrind] = useState(() => searchParams.get('grind') || 'ALL');
  const [availability, setAvailability] = useState(() => searchParams.get('avail') || 'ALL');
  const [varietyFilter, setVarietyFilter] = useState(() => searchParams.get('variety') || 'ALL');
  const [vegOnly, setVegOnly] = useState(() => searchParams.get('veg') === '1');
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [visibleCount, setVisibleCount] = useState(() => {
    const parsed = Number(searchParams.get('limit') || PAGE_SIZE);
    return Number.isFinite(parsed) && parsed >= PAGE_SIZE ? parsed : PAGE_SIZE;
  });

  useEffect(() => {
    setLoading(true);
    Promise.all([apiRequest('/menu'), apiRequest('/origins')])
      .then(([menuList, originsRes]) => {
        setItems(Array.isArray(menuList) ? menuList : []);
        setOriginData(originsRes || { counts: null, origins: [], varieties: [] });
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Sync URL & sessionStorage so opening an item and returning restores exact filters.
  useEffect(() => {
    const params = new URLSearchParams();
    if (category && category !== 'ALL') params.set('category', category);
    if (category === 'COFFEE_BEANS' && beansView === 'ORIGINS') params.set('view', 'origins');
    if (search.trim()) params.set('q', search.trim());
    if (region !== 'ALL') params.set('region', region);
    if (originCountry !== 'ALL') params.set('origin', originCountry);
    if (servingTemp !== 'ALL') params.set('temp', servingTemp);
    if (preparation !== 'ALL') params.set('prep', preparation);
    if (roast !== 'ALL') params.set('roast', roast);
    if (grind !== 'ALL') params.set('grind', grind);
    if (availability !== 'ALL') params.set('avail', availability);
    if (varietyFilter !== 'ALL') params.set('variety', varietyFilter);
    if (vegOnly) params.set('veg', '1');
    if (visibleCount > PAGE_SIZE) params.set('limit', String(visibleCount));

    const qs = params.toString();
    try {
      sessionStorage.setItem(STORAGE_KEY, qs);
    } catch {
      // ignore storage unavailability
    }
    const nextUrl = qs ? `/menu?${qs}` : '/menu';
    const currentQs = searchParams.toString();
    if (qs !== currentQs) {
      router.replace(nextUrl, { scroll: false });
    }
  }, [
    category,
    beansView,
    search,
    region,
    originCountry,
    servingTemp,
    preparation,
    roast,
    grind,
    availability,
    varietyFilter,
    vegOnly,
    visibleCount,
    router,
    searchParams
  ]);

  const resetFilters = useCallback(() => {
    setCategory('ALL');
    setBeansView('SHOP');
    setRegion('ALL');
    setOriginCountry('ALL');
    setServingTemp('ALL');
    setPreparation('ALL');
    setRoast('ALL');
    setGrind('ALL');
    setAvailability('ALL');
    setVarietyFilter('ALL');
    setVegOnly(false);
    setSearch('');
    setVisibleCount(PAGE_SIZE);
  }, []);

  const isExploreOrigins = category === 'COFFEE_BEANS' && beansView === 'ORIGINS';

  const categoryCounts = useMemo(() => {
    const counts = {
      ALL: items.length,
      GLOBAL_COFFEE: 0,
      COFFEE_BEANS: 0,
      FOOD_PAIRING: 0
    };
    items.forEach((item) => {
      if (counts[item.category] !== undefined) {
        counts[item.category] += 1;
      }
    });
    return counts;
  }, [items]);

  const regions = useMemo(() => {
    const sourceList = isExploreOrigins
      ? originData.origins.map((o) => o.macroRegion)
      : items
          .filter((i) => category === 'ALL' || i.category === category)
          .map((i) => i.region);
    return ['ALL', ...Array.from(new Set(sourceList.filter(Boolean))).sort()];
  }, [items, originData.origins, category, isExploreOrigins]);

  const beanOriginCountries = useMemo(() => {
    const source = isExploreOrigins
      ? originData.origins.map((o) => o.country)
      : items.filter((i) => i.category === 'COFFEE_BEANS').map((i) => i.originCountry);
    return ['ALL', ...Array.from(new Set(source.filter(Boolean))).sort()];
  }, [items, originData.origins, isExploreOrigins]);

  const preparationOptions = useMemo(() => {
    const scoped = items.filter((i) => category === 'ALL' || i.category === category);
    const values = scoped
      .map((i) => (category === 'FOOD_PAIRING' ? i.subcategory : i.brewingMethod || i.subcategory))
      .filter(Boolean);
    return ['ALL', ...Array.from(new Set(values)).sort()];
  }, [items, category]);

  const roastOptions = useMemo(() => {
    const values = items
      .filter((i) => i.category === 'COFFEE_BEANS')
      .map((i) => i.roastLevel)
      .filter((r) => r && r !== 'N/A');
    return ['ALL', ...Array.from(new Set(values)).sort()];
  }, [items]);

  const grindOptionList = useMemo(() => {
    const tokens = new Set();
    items
      .filter((i) => i.category === 'COFFEE_BEANS')
      .forEach((i) => {
        String(i.grindOptions || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .forEach((t) => tokens.add(t));
      });
    return ['ALL', ...Array.from(tokens).sort()];
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = foldAccents(search.trim());
    return items.filter((item) => {
      if (category !== 'ALL' && item.category !== category) return false;

      if (category === 'COFFEE_BEANS' && beansView === 'SHOP') {
        const purchasable = item.priceInr != null && Number(item.priceInr) > 0 && item.isAvailable && item.stockQty > 0;
        if (availability === 'IN_STOCK' && !purchasable) return false;
        if (availability === 'UNAVAILABLE' && purchasable) return false;
      }

      if (region !== 'ALL' && item.region !== region) return false;
      if (originCountry !== 'ALL' && foldAccents(item.originCountry) !== foldAccents(originCountry)) return false;

      if (servingTemp !== 'ALL') {
        if (!foldAccents(item.servingTemp).includes(foldAccents(servingTemp))) return false;
      }

      if (preparation !== 'ALL') {
        const prepField = foldAccents(`${item.brewingMethod || ''} ${item.subcategory || ''}`);
        if (!prepField.includes(foldAccents(preparation))) return false;
      }

      if (roast !== 'ALL' && foldAccents(item.roastLevel) !== foldAccents(roast)) return false;
      if (grind !== 'ALL' && !foldAccents(item.grindOptions).includes(foldAccents(grind))) return false;
      if (vegOnly && !item.isVeg) return false;

      if (q) {
        const haystack = foldAccents(
          `${item.name} ${item.localName || ''} ${item.aliases || ''} ${item.originCountry} ${item.growingRegion || ''} ${item.variety || ''} ${item.region || ''} ${item.brewingMethod || ''} ${item.ingredients} ${item.tastingNotes} ${item.subcategory}`
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    items,
    category,
    beansView,
    availability,
    region,
    originCountry,
    servingTemp,
    preparation,
    roast,
    grind,
    vegOnly,
    search
  ]);

  const filteredOrigins = useMemo(() => {
    const q = foldAccents(search.trim());
    return originData.origins.filter((o) => {
      if (region !== 'ALL' && o.macroRegion !== region) return false;
      if (originCountry !== 'ALL' && foldAccents(o.country) !== foldAccents(originCountry)) return false;
      if (varietyFilter !== 'ALL' && !o.varieties.some((v) => v.slug === varietyFilter)) return false;
      if (availability === 'STOCKED' && !(o.matchingBeans && o.matchingBeans.length > 0)) return false;
      if (availability === 'REFERENCE' && o.matchingBeans && o.matchingBeans.length > 0) return false;

      if (q) {
        const varNames = o.varieties.map((v) => `${v.name} ${v.aliases || ''}`).join(' ');
        const haystack = foldAccents(
          `${o.country} ${o.growingRegion} ${o.macroRegion} ${o.localName || ''} ${o.aliases || ''} ${o.species} ${o.processingMethods} ${varNames}`
        );
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [originData.origins, region, originCountry, varietyFilter, availability, search]);

  const displayedItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount]
  );

  const displayedOrigins = useMemo(
    () => filteredOrigins.slice(0, visibleCount),
    [filteredOrigins, visibleCount]
  );

  const hasActiveFilters =
    category !== 'ALL' ||
    beansView !== 'SHOP' ||
    region !== 'ALL' ||
    originCountry !== 'ALL' ||
    servingTemp !== 'ALL' ||
    preparation !== 'ALL' ||
    roast !== 'ALL' ||
    grind !== 'ALL' ||
    availability !== 'ALL' ||
    varietyFilter !== 'ALL' ||
    vegOnly ||
    search.trim().length > 0;

  const tabs = [
    { key: 'ALL', label: 'All Offerings', count: categoryCounts.ALL },
    { key: 'GLOBAL_COFFEE', label: 'Coffee Drinks', count: categoryCounts.GLOBAL_COFFEE },
    { key: 'COFFEE_BEANS', label: 'Coffee Beans', count: categoryCounts.COFFEE_BEANS },
    { key: 'FOOD_PAIRING', label: 'Bakery', count: categoryCounts.FOOD_PAIRING }
  ];

  const handleCategoryChange = (nextCategory) => {
    setCategory(nextCategory);
    setRegion('ALL');
    setOriginCountry('ALL');
    setServingTemp('ALL');
    setPreparation('ALL');
    setRoast('ALL');
    setGrind('ALL');
    setAvailability('ALL');
    setVarietyFilter('ALL');
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="py-5">
      <div className="container">
        <div className="text-center mb-5">
          <span className="text-uppercase small fw-bold" style={{ color: '#8b5e34', letterSpacing: '0.14em' }}>
            Traceable Craft Catalog
          </span>
          <h1 className="display-4 fw-bold">Coffee Drinks, Beans &amp; Bakery</h1>
          <p className="text-muted mx-auto" style={{ maxWidth: '720px' }}>
            Search across {categoryCounts.ALL || 'our'} curated offerings and {originData.counts?.originProfiles || 'global'} documented growing regions by English name, local spelling, unaccented alias, or origin.
          </p>
        </div>

        {/* Category & Filter Bar */}
        <div className="surface-card p-3 p-md-4 mb-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
            <div className="d-flex flex-wrap gap-2" role="tablist" aria-label="Menu categories">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={category === tab.key}
                  onClick={() => handleCategoryChange(tab.key)}
                  className={`btn rounded-pill px-3 px-md-4 ${
                    category === tab.key ? 'btn-espresso' : 'btn-outline-secondary'
                  }`}
                >
                  {tab.label}
                  {!loading && (
                    <span className={`ms-2 badge rounded-pill ${category === tab.key ? 'bg-light text-dark' : 'text-bg-light border'}`}>
                      {tab.count}
                    </span>
                  )}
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
                    setOriginCountry('ALL');
                    setVarietyFilter('ALL');
                    setAvailability('ALL');
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`btn d-inline-flex align-items-center gap-2 ${
                    beansView === 'SHOP' ? 'btn-gold fw-bold' : 'btn-outline-dark'
                  }`}
                >
                  <ShoppingBag size={15} /> Shop Beans ({categoryCounts.COFFEE_BEANS})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBeansView('ORIGINS');
                    setRegion('ALL');
                    setOriginCountry('ALL');
                    setRoast('ALL');
                    setGrind('ALL');
                    setAvailability('ALL');
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`btn d-inline-flex align-items-center gap-2 ${
                    beansView === 'ORIGINS' ? 'btn-gold fw-bold' : 'btn-outline-dark'
                  }`}
                >
                  <Compass size={15} /> Explore Origins ({originData.counts?.originProfiles ?? originData.origins.length})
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
                  aria-label="Search catalog"
                  className="form-control"
                  placeholder={
                    isExploreOrigins
                      ? 'Search country, region, local name, or variety...'
                      : 'Search English, local name, alias (e.g. ca phe), origin...'
                  }
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setVisibleCount(PAGE_SIZE);
                  }}
                />
              </div>
            </div>

            {category === 'GLOBAL_COFFEE' && (
              <>
                <div className="col-6 col-md-3 col-lg-2">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <SlidersHorizontal size={15} />
                    </span>
                    <select
                      aria-label="Serving temperature"
                      className="form-select"
                      value={servingTemp}
                      onChange={(e) => {
                        setServingTemp(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                    >
                      <option value="ALL">Hot &amp; Iced</option>
                      <option value="Hot">Hot</option>
                      <option value="Iced">Iced</option>
                    </select>
                  </div>
                </div>

                <div className="col-6 col-md-4 col-lg-3">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <Coffee size={15} />
                    </span>
                    <select
                      aria-label="Drink preparation"
                      className="form-select"
                      value={preparation}
                      onChange={(e) => {
                        setPreparation(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                    >
                      {preparationOptions.map((p) => (
                        <option key={p} value={p}>
                          {p === 'ALL' ? 'All Preparations' : p}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="col-md-5 col-lg-3">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <Globe size={15} />
                    </span>
                    <select
                      aria-label="Coffee region"
                      className="form-select"
                      value={region}
                      onChange={(e) => {
                        setRegion(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                    >
                      {regions.map((r) => (
                        <option key={r} value={r}>
                          {r === 'ALL' ? 'All World Regions' : r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            {category === 'COFFEE_BEANS' && beansView === 'SHOP' && (
              <>
                <div className="col-6 col-md-3 col-lg-2">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <Globe size={15} />
                    </span>
                    <select
                      aria-label="Bean origin"
                      className="form-select"
                      value={originCountry}
                      onChange={(e) => {
                        setOriginCountry(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                    >
                      {beanOriginCountries.map((c) => (
                        <option key={c} value={c}>
                          {c === 'ALL' ? 'All Origins' : c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="col-6 col-md-3 col-lg-2">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <Flame size={15} />
                    </span>
                    <select
                      aria-label="Roast level"
                      className="form-select"
                      value={roast}
                      onChange={(e) => {
                        setRoast(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                    >
                      {roastOptions.map((r) => (
                        <option key={r} value={r}>
                          {r === 'ALL' ? 'All Roasts' : r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="col-6 col-md-3 col-lg-2">
                  <select
                    aria-label="Grind option"
                    className="form-select"
                    value={grind}
                    onChange={(e) => {
                      setGrind(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                  >
                    {grindOptionList.map((g) => (
                      <option key={g} value={g}>
                        {g === 'ALL' ? 'All Grinds' : g}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-6 col-md-3 col-lg-2">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <PackageCheck size={15} />
                    </span>
                    <select
                      aria-label="Bean availability"
                      className="form-select"
                      value={availability}
                      onChange={(e) => {
                        setAvailability(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                    >
                      <option value="ALL">All Availability</option>
                      <option value="IN_STOCK">In Stock Only</option>
                      <option value="UNAVAILABLE">Unavailable / Pending</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {isExploreOrigins && (
              <>
                <div className="col-6 col-md-4 col-lg-2">
                  <select
                    aria-label="Origin country"
                    className="form-select"
                    value={originCountry}
                    onChange={(e) => {
                      setOriginCountry(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                  >
                    {beanOriginCountries.map((c) => (
                      <option key={c} value={c}>
                        {c === 'ALL' ? 'All Countries' : c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-6 col-md-4 col-lg-2">
                  <select
                    aria-label="Macro region"
                    className="form-select"
                    value={region}
                    onChange={(e) => {
                      setRegion(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                  >
                    {regions.map((r) => (
                      <option key={r} value={r}>
                        {r === 'ALL' ? 'All Regions' : r}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-6 col-md-4 col-lg-2">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <Sprout size={15} />
                    </span>
                    <select
                      aria-label="Coffee variety"
                      className="form-select"
                      value={varietyFilter}
                      onChange={(e) => {
                        setVarietyFilter(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                    >
                      <option value="ALL">All Varieties</option>
                      {originData.varieties.map((v) => (
                        <option key={v.slug} value={v.slug}>
                          {v.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="col-6 col-md-4 col-lg-2">
                  <select
                    aria-label="Origin stock availability"
                    className="form-select"
                    value={availability}
                    onChange={(e) => {
                      setAvailability(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                  >
                    <option value="ALL">All Origins</option>
                    <option value="STOCKED">Stocked in Shop</option>
                    <option value="REFERENCE">Reference Only</option>
                  </select>
                </div>
              </>
            )}

            {category === 'FOOD_PAIRING' && (
              <>
                <div className="col-md-5 col-lg-4">
                  <select
                    aria-label="Bakery style"
                    className="form-select"
                    value={preparation}
                    onChange={(e) => {
                      setPreparation(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                  >
                    {preparationOptions.map((p) => (
                      <option key={p} value={p}>
                        {p === 'ALL' ? 'All Bakery Styles' : p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-md-4 col-lg-2">
                  <button
                    type="button"
                    onClick={() => {
                      setVegOnly((v) => !v);
                      setVisibleCount(PAGE_SIZE);
                    }}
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

            {category === 'ALL' && (
              <>
                <div className="col-md-4 col-lg-3">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <Globe size={16} />
                    </span>
                    <select
                      aria-label="World region"
                      className="form-select"
                      value={region}
                      onChange={(e) => {
                        setRegion(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                    >
                      {regions.map((r) => (
                        <option key={r} value={r}>
                          {r === 'ALL' ? 'All World Regions' : r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="col-md-4 col-lg-3">
                  <div className="input-group">
                    <span className="input-group-text bg-white">
                      <SlidersHorizontal size={16} />
                    </span>
                    <select
                      aria-label="Serving temperature"
                      className="form-select"
                      value={servingTemp}
                      onChange={(e) => {
                        setServingTemp(e.target.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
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
                    onClick={() => {
                      setVegOnly((v) => !v);
                      setVisibleCount(PAGE_SIZE);
                    }}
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

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 pt-2 border-top small text-muted">
            <div>
              {loading
                ? 'Loading catalog...'
                : isExploreOrigins
                ? `Showing ${displayedOrigins.length} of ${filteredOrigins.length} origin profiles`
                : `Showing ${displayedItems.length} of ${filteredItems.length} catalog offerings`}
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn btn-sm btn-outline-dark rounded-pill px-3 d-inline-flex align-items-center gap-1"
              >
                <RotateCcw size={13} /> Reset filters
              </button>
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

            {filteredOrigins.length === 0 ? (
              <div className="surface-card p-5 text-center">
                <h5>No origins match your filters</h5>
                <p className="text-muted mb-3">Try clearing your search or resetting origin filters.</p>
                <button type="button" className="btn btn-espresso rounded-pill px-4" onClick={resetFilters}>
                  Reset filters
                </button>
              </div>
            ) : (
              <>
                <div className="row g-4">
                  {displayedOrigins.map((origin, idx) => (
                    <div className="col-md-6 col-lg-4" key={origin.slug}>
                      <div className="menu-card h-100 d-flex flex-column">
                        {origin.imageUrl && (
                          <Link href={`/origins/${origin.slug}`} className="text-decoration-none">
                            <div className="menu-card-img-wrap">
                              <img
                                src={origin.imageUrl}
                                alt={origin.imageAlt || `${origin.growingRegion}, ${origin.country}`}
                                className="menu-card-img"
                                loading={idx < 3 ? 'eager' : 'lazy'}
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
                              <span className="small text-muted">Reference Only — Not Sold</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {filteredOrigins.length > displayedOrigins.length && (
                  <div className="text-center mt-4">
                    <button
                      type="button"
                      className="btn btn-outline-dark rounded-pill px-4"
                      onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                    >
                      Load More Origins ({filteredOrigins.length - displayedOrigins.length} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        ) : filteredItems.length === 0 ? (
          <div className="surface-card p-5 text-center">
            <h5>No creations match your filters</h5>
            <p className="text-muted mb-3">Try clearing your search or adjusting category filters.</p>
            <button
              type="button"
              className="btn btn-espresso rounded-pill px-4"
              onClick={resetFilters}
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            <div className="row g-4">
              {displayedItems.map((item, idx) => (
                <div className="col-md-6 col-lg-4" key={item.id}>
                  <MenuCard item={item} eager={idx < 3} />
                </div>
              ))}
            </div>

            {filteredItems.length > displayedItems.length && (
              <div className="text-center mt-4">
                <button
                  type="button"
                  className="btn btn-espresso rounded-pill px-4"
                  onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
                >
                  Load More ({filteredItems.length - displayedItems.length} remaining)
                </button>
              </div>
            )}
          </>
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
