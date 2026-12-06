import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import { ShopProvider } from '@/context/ShopContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'AUREVO CAFE | Global Single-Estate Roastery & Patisserie',
  description:
    'Experience world coffee origins from Chikmagalur to Ethiopia, single-estate roasted beans, and artisanal patisserie with seamless UPI & GST billing.'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ShopProvider>
          <div className="d-flex flex-column min-vh-100">
            <Navbar />
            <main className="flex-grow-1">{children}</main>
            <Footer />
          </div>
        </ShopProvider>
      </body>
    </html>
  );
}
