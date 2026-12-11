import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CallButton from '@/components/CallButton';
import AdminGuard from '@/components/admin/AdminGuard';
import { CartProvider } from '@/lib/cart';
import Home from '@/pages/Home';
import Category from '@/pages/Category';
import ProductDetail from '@/pages/ProductDetail';
import Cart from '@/pages/Cart';
import About from '@/pages/About';
import Contact from '@/pages/Contact';
import SearchResults from '@/pages/SearchResults';
import AdminLogin from '@/pages/admin/AdminLogin';
import AdminLayout from '@/pages/admin/AdminLayout';
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminProducts from '@/pages/admin/AdminProducts';
import AdminCategories from '@/pages/admin/AdminCategories';
import AdminOrders from '@/pages/admin/AdminOrders';
import AdminReviews from '@/pages/admin/AdminReviews';
import AdminHomepage from '@/pages/admin/AdminHomepage';
import AdminNewProducts from '@/pages/admin/AdminNewProducts';
import AdminLeads from '@/pages/admin/AdminLeads';

function ScrollToTop() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return null;
}

function Storefront() {
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/danh-muc/:slug" element={<Category />} />
          <Route path="/san-pham/:slug" element={<ProductDetail />} />
          <Route path="/gio-hang" element={<Cart />} />
          <Route path="/gioi-thieu" element={<About />} />
          <Route path="/lien-he" element={<Contact />} />
          <Route path="/tim-kiem" element={<SearchResults />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
      <CallButton />
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminGuard />}>
            <Route element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="products" element={<AdminProducts />} />
              <Route path="categories" element={<AdminCategories />} />
              <Route path="orders" element={<AdminOrders />} />
              <Route path="reviews" element={<AdminReviews />} />
              <Route path="homepage" element={<AdminHomepage />} />
              <Route path="new-products" element={<AdminNewProducts />} />
              <Route path="leads" element={<AdminLeads />} />
            </Route>
          </Route>
          <Route path="*" element={<Storefront />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
