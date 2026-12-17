import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import CartDrawer from "./components/CartDrawer";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Product from "./pages/Product";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import Policy from "./pages/Policies";
import Contact from "./pages/Contact";
import Track from "./pages/Track";
import Gallery from "./pages/Gallery";
import ErrorBoundary from "./components/ErrorBoundary";
import AnnouncementBar from "./components/AnnouncementBar";
import Toast from "./components/Toast";
import ChatWidget from "./components/ChatWidget";
import Vault from "./pages/Vault";
import Wishlist from "./pages/Wishlist";
import Reviews from "./pages/Reviews";
import Faq from "./pages/Faq";
import CustomOrder from "./pages/CustomOrder";
import { SiteProvider } from "./context/SiteContext";
import { usePageViews } from "./lib/analytics";
import { CartProvider } from "./context/CartContext";

const Admin = lazy(() => import("./pages/Admin"));

function Shell() {
  usePageViews();
  return (
    <>
      <ScrollToTop />
      <AnnouncementBar />
      <Navbar />
      <main id="main">
        <ErrorBoundary>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:id" element={<Product />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-success" element={<OrderSuccess />} />
          <Route path="/about" element={<About />} />
          <Route path="/vault" element={<Vault />} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/custom-order" element={<CustomOrder />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/track" element={<Track />} />
          <Route path="/shipping-returns" element={<Policy page="shipping" />} />
          <Route path="/privacy" element={<Policy page="privacy" />} />
          <Route path="/terms" element={<Policy page="terms" />} />
          <Route path="/admin" element={<Suspense fallback={<p className="center muted section">Loading…</p>}><Admin /></Suspense>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </ErrorBoundary>
      </main>
      <Footer />
      <CartDrawer />
      <Toast />
      <ChatWidget />
    </>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <CartProvider>
        <Shell />
      </CartProvider>
    </SiteProvider>
  );
}
