'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, User, ShieldCheck, Coffee } from 'lucide-react';
import { useShop } from '@/context/ShopContext';

export default function Navbar() {
  const pathname = usePathname();
  const { cartCount, auth } = useShop();

  const links = [
    { href: '/', label: 'Home' },
    { href: '/menu', label: 'Global Menu' },
    { href: '/about', label: 'Origins & Story' },
    { href: '/feedback', label: 'Reviews' },
    { href: '/contact', label: 'Reserve & Contact' }
  ];

  return (
    <nav className="navbar navbar-expand-lg sticky-top aurevo-nav py-3 no-print">
      <div className="container">
        <Link href="/" className="aurevo-brand d-flex align-items-center gap-2">
          <Coffee size={22} color="#e2c593" />
          <span>AUREVO CAFE</span>
        </Link>

        <div className="d-flex align-items-center gap-2 d-lg-none">
          <Link href="/cart" className="btn btn-sm btn-gold position-relative px-3">
            <ShoppingBag size={16} />
            {cartCount > 0 && (
              <span className="ms-1 badge bg-dark text-warning">{cartCount}</span>
            )}
          </Link>
        </div>

        <div className="collapse navbar-collapse show" id="aurevoNavbar">
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-3 align-items-lg-center mt-3 mt-lg-0">
            {links.map((item) => (
              <li className="nav-item" key={item.href}>
                <Link
                  href={item.href}
                  className={`nav-link ${pathname === item.href ? 'active' : ''}`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="d-flex flex-wrap align-items-center gap-2 mt-2 mt-lg-0">
            <Link href="/orders" className="btn btn-sm btn-outline-gold d-flex align-items-center gap-1 px-3 py-2">
              <User size={15} />
              <span>{auth.customer ? auth.customer.customerCode : 'Customer ID'}</span>
            </Link>

            <Link href="/admin" className="btn btn-sm btn-outline-light opacity-75 d-flex align-items-center gap-1 px-3 py-2">
              <ShieldCheck size={15} />
              <span>Admin</span>
            </Link>

            <Link href="/cart" className="btn btn-sm btn-gold d-none d-lg-flex align-items-center gap-2 px-3 py-2">
              <ShoppingBag size={16} />
              <span>Cart ({cartCount})</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
