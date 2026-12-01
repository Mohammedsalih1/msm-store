// import { useEffect, useState } from 'react';
// import { supabase } from './lib/supabase';
// import Navbar from './Components/Navbar';
// import ProductCard from './Components/ProductCard';
// import CartDrawer from './Components/CartDrawer';
// import CheckoutForm from './Components/CheckoutForm';
// import './App.css'
// import HeroSlider from './Components/HeroSection';

// export default function App() {
//   const [isCartOpen, setIsCartOpen] = useState(false);
//   const [view, setView] = useState('store'); // 'store' | 'checkout'
//   const [products, setProducts] = useState([]);
//   const [loadingProducts, setLoadingProducts] = useState(true);
//   const [fetchError, setFetchError] = useState('');

//   useEffect(() => {
//     const fetchProducts = async () => {
//       try {
//         setFetchError('');
//         const { data, error } = await supabase
//           .from('products')
//           .select('*')
//           .eq('is_active', true)
//           .order('created_at', { ascending: false });

//         if (error) throw error;
//         setProducts(data || []);
//       } catch (err) {
//         console.error('Error loading products:', err);
//         setFetchError('تعذر تحميل المنتجات حالياً.');
//       } finally {
//         setLoadingProducts(false);
//       }
//     };

//     fetchProducts();
//   }, []);

//   const handleProceedToCheckout = () => {
//     setIsCartOpen(false);
//     setView('checkout');
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   };

//   const handleBackToStore = () => {
//     setView('store');
//     window.scrollTo({ top: 0, behavior: 'smooth' });
//   };

//   return (
//     <div className="min-h-screen bg-canvas text-ink">
//       <Navbar onOpenCart={() => setIsCartOpen(true)} />

//       <main className="mx-auto max-w-6xl px-4 py-8">
//         {view === 'checkout' ? (
//           <CheckoutForm onBackToStore={handleBackToStore} />
//         ) : (
//           <>
//             <HeroSlider />

//             {loadingProducts ? (
//               <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
//                 {[1, 2, 3].map((n) => (
//                   <div
//                     key={n}
//                     className="h-96 animate-pulse rounded-2xl border border-border-subtle bg-surface"
//                   />
//                 ))}
//               </div>
//             ) : fetchError ? (
//               <div className="rounded-2xl border border-red-200 bg-surface p-8 text-center shadow-card">
//                 <p className="text-sm font-bold text-red-600">{fetchError}</p>
//               </div>

//             ) : products.length === 0 ? (
//               <div className="rounded-2xl border border-border-subtle bg-surface p-10 text-center shadow-card">
//                 <p className="text-sm font-bold text-ink">
//                   لا توجد منتجات معروضة حالياً.
//                 </p>
//                 <p className="mt-1 text-xs text-ink-muted">
//                   أضف منتجاً في جدول products بـ Supabase أو من لوحة الأدمن لتظهر المنتجات هنا.
//                 </p>
//               </div>
//             ) : (

//               <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
//                 {products.map((product) => (
//                   <ProductCard key={product.id} product={product} />
//                 ))}
//               </section>
//             )}
//           </>
//         )}
//       </main>

//       <CartDrawer
//         isOpen={isCartOpen}
//         onClose={() => setIsCartOpen(false)}
//         onProceedToCheckout={handleProceedToCheckout}
//       />
//     </div>
//   );
// }

import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import Navbar from './Components/Navbar';
import ProductCard from './Components/ProductCard';
import CartDrawer from './Components/CartDrawer';
import CheckoutForm from './Components/CheckoutForm';
import './App.css';
import HeroSlider from './Components/HeroSection';
import AdminLogin from './Components/admin/AdminLogin';
import AdminDashboard from './Components/admin/AdminDashboard';
import Footer from './Components/Footer';

const isAdminHash = () =>
  window.location.hash.replace(/^#/, '').toLowerCase() === 'admin';

export default function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [view, setView] = useState(() => (isAdminHash() ? 'admin' : 'store')); // 'store' | 'checkout' | 'admin'
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const fetchProducts = async () => {
    try {
      setFetchError('');
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      console.error('Error loading products:', err);
      setFetchError('تعذر تحميل المنتجات حالياً.');
    } finally {
      setLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session ?? null);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      setAuthLoading(false);
    });

    const handleHashChange = () => {
      if (isAdminHash()) {
        setIsCartOpen(false);
        setView('admin');
      } else {
        setView((prev) => (prev === 'admin' ? 'store' : prev));
        fetchProducts();
      }
    };

    window.addEventListener('hashchange', handleHashChange);

    return () => {
      active = false;
      subscription.unsubscribe();
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    setView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToStore = () => {
    if (window.location.hash === '#admin') {
      window.history.pushState(
        '',
        document.title,
        window.location.pathname + window.location.search
      );
    }
    setView('store');
    fetchProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdmin = () => {
    setIsCartOpen(false);
    window.location.hash = 'admin';
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isAdminView = view === 'admin';

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {!isAdminView && <Navbar onOpenCart={() => setIsCartOpen(true)} />}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        {isAdminView ? (
          authLoading ? (
            <div className="rounded-2xl border border-border-subtle bg-surface p-10 text-center text-xs font-bold text-ink-muted shadow-card">
              جاري التحقق من جلسة الإدارة...
            </div>
          ) : session ? (
            <AdminDashboard session={session} onBackToStore={handleBackToStore} />
          ) : (
            <AdminLogin onBackToStore={handleBackToStore} />
          )
        ) : view === 'checkout' ? (
          <CheckoutForm onBackToStore={handleBackToStore} />
        ) : (
          <>
            <HeroSlider />

            {loadingProducts ? (
              <div className="grid grid-cols-2 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-96 animate-pulse rounded-2xl border border-border-subtle bg-surface"
                  />
                ))}
              </div>
            ) : fetchError ? (
              <div className="rounded-2xl border border-red-200 bg-surface p-8 text-center shadow-card">
                <p className="text-sm font-bold text-red-600">{fetchError}</p>
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-2xl border border-border-subtle bg-surface p-10 text-center shadow-card">
                <p className="text-sm font-bold text-ink">
                  لا توجد منتجات معروضة حالياً.
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  أضف منتجاً في جدول products بـ Supabase أو من لوحة الأدمن لتظهر المنتجات هنا.
                </p>
              </div>
            ) : (
              <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </section>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-border-subtle bg-surface py-5">
        <Footer />
        {/* <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-ink-muted">
          <p className="font-semibold">MSM Store</p>
          <button
            type="button"
            onClick={handleOpenAdmin}
            className="rounded-lg px-2.5 py-1 text-xs font-bold text-ink-muted transition hover:bg-primary-soft hover:text-primary"
          >
            لوحة الإدارة
          </button>
        </div> */}
      </footer>

      {!isAdminView && (
        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          onProceedToCheckout={handleProceedToCheckout}
        />
      )}
    </div>
  );
}