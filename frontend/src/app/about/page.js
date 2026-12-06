import Link from 'next/link';
import { Globe, Flame, ShieldCheck, Coffee } from 'lucide-react';

export default function AboutPage() {
  const pillars = [
    {
      icon: Globe,
      title: 'Direct Global Estates',
      text: 'We partner with micro-lots in Chikmagalur, Gedeb (Ethiopia), Huila (Colombia), Nyeri (Kenya), Blue Mountain (Jamaica), and Sumatra.'
    },
    {
      icon: Flame,
      title: 'Precision Small-Batch Roasting',
      text: 'Light floral profiles for pour-over clarity, balanced medium roasts for velvety milk drinks, and rich dark roasts for Saigon phin and Turkish cezve.'
    },
    {
      icon: ShieldCheck,
      title: '100% Ingredient Disclosure',
      text: 'Every menu item—from A2 farm milk and single-origin espresso to Valrhona 70% chocolate and Normandy butter—is disclosed openly with allergen notices.'
    },
    {
      icon: Coffee,
      title: 'Crafted Patisserie Pairings',
      text: 'Our stone-deck viennoiserie, Basque burnt cheesecake, and eggless mascarpone tiramisu are baked fresh daily to complement every roast.'
    }
  ];

  return (
    <div>
      <section className="section-dark py-5">
        <div className="container py-4 text-center">
          <span className="text-uppercase small fw-bold text-warning" style={{ letterSpacing: '0.16em' }}>
            Our Philosophy
          </span>
          <h1 className="display-4 fw-bold mt-2 mb-3">AUREVO CAFE — Global Terroir Meets Indian Craft</h1>
          <p className="lead text-light opacity-75 mx-auto" style={{ maxWidth: '700px' }}>
            Founded to unite the world&apos;s greatest coffee rituals under one roof—from traditional South Indian brass-filter decoction to Kyoto 14-hour ice drip and Istanbul hot-sand brewing.
          </p>
        </div>
      </section>

      <section className="py-5">
        <div className="container">
          <div className="row g-4">
            {pillars.map((p) => {
              const Icon = p.icon;
              return (
                <div className="col-md-6" key={p.title}>
                  <div className="surface-card p-4 h-100">
                    <div className="p-2 rounded-3 d-inline-block mb-3" style={{ background: '#f2eadc', color: '#8b5e34' }}>
                      <Icon size={24} />
                    </div>
                    <h4 className="fw-bold">{p.title}</h4>
                    <p className="text-muted mb-0">{p.text}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-center mt-5">
            <Link href="/menu" className="btn btn-espresso btn-lg rounded-pill px-5">
              Taste Our Global Menu &rarr;
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
