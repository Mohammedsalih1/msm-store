import { useEffect, useState } from 'react';
import {
  MapPin,
  MessageCircle,
  RefreshCw,
  PackageCheck,
  Clock,
  Printer,
  XCircle,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

const STATUS_CONFIG = {
  pending: {
    label: 'قيد الانتظار',
    badgeClass: 'bg-amber-100 text-amber-800',
    icon: Clock,
  },
  printing: {
    label: 'قيد الطباعة',
    badgeClass: 'bg-primary-soft text-primary',
    icon: Printer,
  },
  delivered: {
    label: 'تم التسليم',
    badgeClass: 'bg-emerald-100 text-emerald-800',
    icon: PackageCheck,
  },
  cancelled: {
    label: 'ملغي',
    badgeClass: 'bg-red-100 text-red-700',
    icon: XCircle,
  },
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (err) {
      console.error('Error loading orders:', err);
      setErrorMsg('تعذر جلب الطلبات. تأكد من صلاحيات الوصول لجدول orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: nextStatus })
        .eq('id', orderId);

      if (error) throw error;

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: nextStatus } : order
        )
      );
    } catch (err) {
      console.error('Update order status error:', err);
      setErrorMsg('تعذر تحديث حالة الطلب.');
    } finally {
      setUpdatingId(null);
    }
  };

  const formatPhoneForWa = (phone) => {
    if (!phone) return '';
    return String(phone).replace(/[^\d]/g, '');
  };

  const buildCustomerWhatsappUrl = (order) => {
    const cleanPhone = formatPhoneForWa(order.phone_whatsapp);
    const statusLabel = STATUS_CONFIG[order.status]?.label || order.status;
    const text = encodeURIComponent(
      `مرحباً ${order.customer_name} 👋\nتحديث بخصوص طلبك #${
        order.order_number || order.id
      } من MSM Store:\nالحالة الحالية: ${statusLabel}\nالإجمالي: ${Number(
        order.total_amount
      ).toLocaleString()} ${order.items?.[0]?.currency || 'SDG'}`
    );
    return `https://wa.me/${cleanPhone}?text=${text}`;
  };

  const filteredOrders =
    statusFilter === 'all'
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  return (
    <div className="space-y-5">
      {/* شريط التصفية والتحديث */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
              statusFilter === 'all'
                ? 'bg-primary text-white'
                : 'bg-surface-muted text-ink-muted hover:text-ink'
            }`}
          >
            الكل ({orders.length})
          </button>

          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
            const count = orders.filter((o) => o.status === key).length;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`rounded-xl px-3 py-1.5 text-xs font-extrabold transition ${
                  statusFilter === key
                    ? 'bg-primary text-white'
                    : 'bg-surface-muted text-ink-muted hover:text-ink'
                }`}
              >
                {cfg.label} ({count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={fetchOrders}
          className="flex items-center gap-1.5 rounded-xl border border-border-subtle bg-surface-muted px-3 py-2 text-xs font-bold text-ink transition hover:border-primary/40 hover:text-primary"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-border-subtle bg-surface p-10 text-center text-xs text-ink-muted shadow-card">
          جاري تحميل الطلبات...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-border-subtle bg-surface p-10 text-center text-xs text-ink-muted shadow-card">
          لا توجد طلبات مطابقة للتصفية الحالية.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
            const StatusIcon = statusCfg.icon;
            const orderItems = Array.isArray(order.items) ? order.items : [];
            const currency = orderItems[0]?.currency || 'SDG';
            const hasLocation =
              order.location &&
              typeof order.location.lat === 'number' &&
              typeof order.location.lng === 'number';

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border-subtle pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-base font-extrabold text-ink">
                        طلب #{order.order_number || String(order.id).slice(0, 6)}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${statusCfg.badgeClass}`}
                      >
                        <StatusIcon className="h-3.5 w-3.5" />
                        <span>{statusCfg.label}</span>
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs font-bold text-ink">
                      الزبون: {order.customer_name}{' '}
                      <span className="mx-1 text-ink-muted">•</span>
                      <span dir="ltr" className="text-primary">
                        {order.phone_whatsapp}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      العنوان: {order.city} — {order.area}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="تغيير حالة الطلب"
                      disabled={updatingId === order.id}
                      value={order.status || 'pending'}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="rounded-xl border border-border-subtle bg-surface-muted px-3 py-2 text-xs font-bold text-ink outline-none focus:border-primary"
                    >
                      <option value="pending">قيد الانتظار</option>
                      <option value="printing">قيد الطباعة</option>
                      <option value="delivered">تم التسليم</option>
                      <option value="cancelled">ملغي</option>
                    </select>

                    {hasLocation && (
                      <a
                        href={`https://maps.google.com/?q=${order.location.lat},${order.location.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary-soft px-3 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        <span>الموقع</span>
                      </a>
                    )}

                    <a
                      href={buildCustomerWhatsappUrl(order)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-white transition hover:bg-primary-hover"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>واتساب</span>
                    </a>
                  </div>
                </div>

                {/* تفاصيل المنتجات */}
                <div className="mt-4 space-y-2 rounded-xl border border-border-subtle bg-surface-muted/70 p-3.5">
                  {orderItems.map((item, idx) => (
                    <div
                      key={`${item.productId || idx}-${item.size}-${idx}`}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-ink">
                        {item.title}{' '}
                        <span className="rounded bg-primary-soft px-1.5 py-0.5 text-[10px] font-bold text-primary">
                          {item.size}
                        </span>{' '}
                        × {item.quantity}
                      </span>
                      <span className="font-bold text-ink">
                        {(item.unitPrice * item.quantity).toLocaleString()} {currency}
                      </span>
                    </div>
                  ))}

                  {order.notes && (
                    <p className="border-t border-border-subtle pt-2 text-xs text-ink-muted">
                      <strong className="text-ink">ملاحظات:</strong> {order.notes}
                    </p>
                  )}

                  <div className="flex items-center justify-between border-t border-border-subtle pt-2 text-sm font-extrabold text-primary">
                    <span>الإجمالي الكلي</span>
                    <span>
                      {Number(order.total_amount).toLocaleString()} {currency}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}