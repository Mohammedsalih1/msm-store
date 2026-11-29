import { useState } from 'react';
import { Package, ClipboardList, LogOut, ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import AdminProducts from './AdminProducts';
import AdminOrders from './AdminOrders';

export default function AdminDashboard({ session, onBackToStore }) {
  const [activeTab, setActiveTab] = useState('products'); // 'products' | 'orders'

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="space-y-6">
      {/* شريط علوي للوحة الأدمن */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-card">
        <div>
          <span className="inline-block rounded-full bg-primary-soft px-3 py-1 text-xs font-extrabold text-primary">
            MSM Technology • Admin Panel
          </span>
          <h1 className="mt-2 text-xl font-extrabold text-ink sm:text-2xl">
            لوحة تحكم المتجر
          </h1>
          <p className="mt-0.5 text-xs text-ink-muted" dir="ltr">
            {session?.user?.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onBackToStore && (
            <button
              type="button"
              onClick={onBackToStore}
              className="flex items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2 text-xs font-bold text-ink transition hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
            >
              <ArrowRight className="h-3.5 w-3.5" />
              <span>عرض المتجر</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>

      {/* تبويبات الإدارة */}
      <div className="flex items-center gap-2 rounded-2xl border border-border-subtle bg-surface p-2 shadow-card w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
            activeTab === 'products'
              ? 'bg-primary text-white shadow-primary'
              : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
          }`}
        >
          <Package className="h-4 w-4" />
          {/* <span>إدارة المنتجات</span> */}
          <AdminProducts />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition ${
            activeTab === 'orders'
              ? 'bg-primary text-white shadow-primary'
              : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          {/* <span>إدارة الطلبات</span> */}
        </button>
      </div>

      {/* محتوى التبويب المختار */}
      {activeTab === 'products' ? (
        <div className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-card text-sm text-ink-muted">
          {/* قسم إدارة المنتجات جاهز للربط (الخطوة القادمة). */}

          <AdminOrders />

        </div>
      ) : (
        <div className="rounded-2xl border border-border-subtle bg-surface p-6 shadow-card text-sm text-ink-muted">
          {/* قسم إدارة الطلبات جاهز للربط (بعد إدارة المنتجات). */}

        </div>
      )}
    </div>
  );
}