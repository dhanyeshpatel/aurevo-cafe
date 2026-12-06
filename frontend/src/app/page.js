'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Globe, Award, Sparkles, Star, Coffee, ShoppingBag } from 'lucide-react';
import { apiRequest } from '@/lib/api';
import MenuCard from '@/components/MenuCard';

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    apiRequest('/menu?featuredOnly=true').then(setFeatured).catch(() => {});
    apiRequest('/feedback').then((data) => setReviews(data.slice(0, 3))).catch(() => {});
  }, []);

  const origins = [
    { name: 'Chikmagalur, India', note: 'Shade-grown Arabica & Brass Filter Decoction' },
    { name: 'Yirgacheffe, Ethiopia', note: 'Floral Jasmine, Bergamot & Bright Stone Fruit' },
    { name: 'Huila, Colombia', note: 'Panela Sweetness & Velvety Caramel Body' },
    { name: 'Blue Mountain, Jamaica', note: 'Ultra-Rare Silky Hazelnut & Zero Bitterness' },
    { name: 'Kyoto & Saigon', note: '14-Hour Cold Drip & Bold Condensed Phin' },
    { name: 'Milan & Istanbul', note: '9-Bar Ristretto Crema & Sand-Brewed Cezve' }
  ];

  return (
    <>
      {/* Editorial Hero */}
      <section className="aurevo-hero d-flex align-items-center py-5">
        <div className="container position-relative" style={{ zIndex: 2 }}>
          <div className="row align-items-center g-5">
            <div className="col-lg-6 animate-rise">
              <div className="hero-badge mb-4">
                <Sparkles size={14} />
                <span>Global Single-Estate Roastery &amp; Patisserie</span>
              </div>
              <h1 className="display-2 fw-bold mb-3" style={{ lineHeight: 1.04 }}>
                World Coffees, <br />
                <span style={{ color: '#e2c593', fontStyle: 'italic' }}>Roasted to Gold.</span>
              </h1>
              <p className="lead text-light opacity-75 mb-4" style={{ maxWidth: '520px' }}>
                From Chikmagalur brass-filter kaapi to Ethiopian V60 pour-overs, Kyoto 14-hour cold drip,
                whole reserve beans, and French cultured-butter viennoiserie—every ingredient disclosed,
                every cup traced, every order billed with official GST precision.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link href="/menu" className="btn btn-gold btn-lg rounded-pill px-4 py-3 d-inline-flex align-items-center gap-2">
                  <span>Explore Global Menu</span>
                  <ArrowRight size={18} />
                </Link>
                <Link href="/menu?category=COFFEE_BEANS" className="btn btn-outline-gold btn-lg rounded-pill px-4 py-3 d-inline-flex align-items-center gap-2">
                  <ShoppingBag size={18} />
                  <span>Shop Reserve Beans</span>
                </Link>
              </div>

              <div className="row g-3 mt-5 pt-3 border-top border-secondary border-opacity-25">
                <div className="col-4">
                  <div className="h3 fw-bold text-warning mb-0">12+</div>
                  <div className="small text-light opacity-75">Global Coffee Origins</div>
                </div>
                <div className="col-4">
                  <div className="h3 fw-bold text-warning mb-0">100%</div>
                  <div className="small text-light opacity-75">Ingredient Transparency</div>
                </div>
                <div className="col-4">
                  <div className="h3 fw-bold text-warning mb-0">UPI + GST</div>
                  <div className="small text-light opacity-75">Verified Billing</div>
                </div>
              </div>
            </div>

            <div className="col-lg-6 animate-rise">
              <div className="position-relative">
                <div className="glass-panel p-3">
                  <img
                    src="/images/hero-roastery.jpg"
                    alt="AUREVO CAFE Signature Espresso and Pour Over"
                    className="img-fluid rounded-4 w-100"
                    style={{ maxHeight: '500px', objectFit: 'cover' }}
                  />
                </div>
                <div
                  className="position-absolute bottom-0 start-0 m-4 p-3 rounded-4 shadow-lg"
                  style={{ background: 'rgba(22, 15, 11, 0.92)', border: '1px solid rgba(226, 197, 147, 0.35)', maxWidth: '280px' }}
                >
                  <div className="d-flex align-items-center gap-2 text-warning small fw-semibold mb-1">
                    <Coffee size={15} />
                    <span>Freshly Micro-Roasted Daily</span>
                  </div>
                  <div className="small text-light opacity-75">
                    Every brew &amp; bakery pairing lists exact estate beans, milk, and allergen details.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Global Origins Strip */}
      <section className="section-warm py-5 border-bottom">
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4">
            <div>
              <span className="text-uppercase small fw-bold" style={{ color: '#8b5e34', letterSpacing: '0.14em' }}>
                From Farm to Brass Cezve
              </span>
              <h2 className="display-5 fw-bold mb-0">Global Coffee Terroirs</h2>
            </div>
            <Link href="/about" className="text-decoration-none fw-semibold mt-2 mt-md-0" style={{ color: '#8b5e34' }}>
              Read Our Sourcing Story &rarr;
            </Link>
          </div>

          <div className="row g-3">
            {origins.map((o) => (
              <div className="col-md-6 col-lg-4" key={o.name}>
                <div className="surface-card p-3 h-100 d-flex align-items-start gap-3">
                  <div className="p-2 rounded-3" style={{ background: '#f2eadc', color: '#8b5e34' }}>
                    <Globe size={20} />
                  </div>
                  <div>
                    <h6 className="fw-bold mb-1">{o.name}</h6>
                    <p className="small text-muted mb-0">{o.note}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Offerings */}
      <section className="py-5">
        <div className="container py-3">
          <div className="text-center mb-5">
            <span className="text-uppercase small fw-bold" style={{ color: '#8b5e34', letterSpacing: '0.14em' }}>
              Curated Signatures
            </span>
            <h2 className="display-5 fw-bold">Coffees, Reserve Beans &amp; Patisserie</h2>
            <p className="text-muted mx-auto" style={{ maxWidth: '620px' }}>
              Explore our highest-rated global brews, single-origin roasted bean packs, and stone-deck baked pairings.
            </p>
          </div>

          <div className="row g-4">
            {featured.slice(0, 6).map((item) => (
              <div className="col-md-6 col-lg-4" key={item.id}>
                <MenuCard item={item} />
              </div>
            ))}
          </div>

          <div className="text-center mt-5">
            <Link href="/menu" className="btn btn-espresso btn-lg rounded-pill px-5 py-3">
              View All 24 Menu Creations &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Why AUREVO */}
      <section className="section-dark py-5">
        <div className="container py-3">
          <div className="row g-4 align-items-center">
            <div className="col-lg-5">
              <span className="text-uppercase small fw-bold text-warning" style={{ letterSpacing: '0.14em' }}>
                Real-World Hospitality
              </span>
              <h2 className="display-5 fw-bold mt-2 mb-3">Built For Connoisseurs, Verified End-to-End.</h2>
              <p className="text-light opacity-75 mb-4">
                Every guest receives a personal Customer ID, transparent ingredient breakdowns, direct UPI QR &amp; gateway checkout, sequential GST tax invoices, and personal greeting notifications.
              </p>
              <Link href="/contact" className="btn btn-gold rounded-pill px-4 py-2">
                Reserve a Tasting Table
              </Link>
            </div>
            <div className="col-lg-7">
              <div className="row g-3">
                <div className="col-md-6">
                  <div className="glass-panel p-4 h-100">
                    <Award className="text-warning mb-3" size={26} />
                    <h5>Unique Customer ID</h5>
                    <p className="small text-light opacity-75 mb-0">
                      Every order links to your official <span className="font-mono-code text-warning">AUR-CUST</span> ID with loyalty points and instant invoice history.
                    </p>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="glass-panel p-4 h-100">
                    <Globe className="text-warning mb-3" size={26} />
                    <h5>Zero Secret Ingredients</h5>
                    <p className="small text-light opacity-75 mb-0">
                      Bean varietal, milk source, cocoa percentage, and allergens are transparently listed on every single item.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guest Feedback */}
      {reviews.length > 0 && (
        <section className="section-warm py-5">
          <div className="container">
            <div className="d-flex justify-content-between align-items-end mb-4">
              <div>
                <span className="text-uppercase small fw-bold" style={{ color: '#8b5e34', letterSpacing: '0.14em' }}>
                  Verified Guests
                </span>
                <h2 className="display-6 fw-bold mb-0">Words From Our Tables</h2>
              </div>
              <Link href="/feedback" className="btn btn-sm btn-outline-dark rounded-pill px-3">
                Share Your Review
              </Link>
            </div>
            <div className="row g-4">
              {reviews.map((r) => (
                <div className="col-md-4" key={r.id}>
                  <div className="surface-card p-4 h-100">
                    <div className="d-flex gap-1 text-warning mb-2">
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star key={idx} size={15} fill="#c59b5f" />
                      ))}
                    </div>
                    <p className="small text-dark mb-3">&ldquo;{r.comment}&rdquo;</p>
                    <div className="small fw-bold">{r.customerName}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
