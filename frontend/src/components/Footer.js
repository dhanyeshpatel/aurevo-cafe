import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="section-dark pt-5 pb-4 mt-auto no-print">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
          <div className="col-lg-4">
            <h4 className="text-warning mb-2" style={{ letterSpacing: '0.14em' }}>AUREVO CAFE</h4>
            <p className="small text-light opacity-75 mb-2">
              Global Single-Estate Roastery, Whole Bean Boutique &amp; Artisanal Patisserie.
              Crafted with traceable beans from India, Ethiopia, Colombia, Jamaica, Kenya, and Italy.
            </p>
            <p className="small text-warning opacity-75 mb-0">
              14, Emerald Promenade, Sindhu Bhavan Road, Ahmedabad
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h6 className="text-uppercase small fw-bold text-warning mb-3">Explore</h6>
            <ul className="list-unstyled small d-grid gap-2">
              <li><Link href="/menu?category=GLOBAL_COFFEE" className="text-light opacity-75 text-decoration-none">Global Coffees</Link></li>
              <li><Link href="/menu?category=COFFEE_BEANS" className="text-light opacity-75 text-decoration-none">Coffee Beans</Link></li>
              <li><Link href="/menu?category=FOOD_PAIRING" className="text-light opacity-75 text-decoration-none">Food Pairings</Link></li>
              <li><Link href="/about" className="text-light opacity-75 text-decoration-none">Origin Story</Link></li>
            </ul>
          </div>

          <div className="col-6 col-lg-3">
            <h6 className="text-uppercase small fw-bold text-warning mb-3">Guest Services</h6>
            <ul className="list-unstyled small d-grid gap-2">
              <li><Link href="/orders" className="text-light opacity-75 text-decoration-none">Customer ID &amp; Track Order</Link></li>
              <li><Link href="/checkout" className="text-light opacity-75 text-decoration-none">Checkout &amp; UPI Pay</Link></li>
              <li><Link href="/feedback" className="text-light opacity-75 text-decoration-none">Leave Feedback</Link></li>
              <li><Link href="/contact" className="text-light opacity-75 text-decoration-none">Reserve a Table</Link></li>
            </ul>
          </div>

          <div className="col-lg-3">
            <h6 className="text-uppercase small fw-bold text-warning mb-3">Hours &amp; Concierge</h6>
            <p className="small text-light opacity-75 mb-1">Daily: 7:30 AM — 11:30 PM</p>
            <p className="small text-light opacity-75 mb-1">Phone: +91 98765 43210</p>
            <p className="small text-light opacity-75 mb-0">Email: concierge@aurevocafe.com</p>
          </div>
        </div>

        <div className="d-flex flex-column flex-md-row justify-content-between align-items-center pt-3 small text-light opacity-50">
          <span>&copy; {new Date().getFullYear()} AUREVO CAFE. All rights reserved.</span>
          <span>Official GST Billing • Traceable Origins</span>
        </div>
      </div>
    </footer>
  );
}
