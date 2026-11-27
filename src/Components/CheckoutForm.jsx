import { useState } from 'react';
import {
  MapPin,
  CheckCircle2,
  MessageCircle,
  Loader2,
  ArrowRight,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CardContext';

const STORE_WHATSAPP_NUMBER = import.meta.env.VITE_STORE_WHATSAPP || '';

export default function CheckoutForm({ onBackToStore }) {
  const { items, totalAmount, clearCart } = useCart();

  const [customerName, setCustomerName] = useState('');
  const [phoneWhatsapp, setPhoneWhatsapp] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState(null);
  const [locStatus, setLocStatus] = useState('idle'); // idle | loading | success | error

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdOrder, setCreatedOrder] = useState(null);

  const currency = items[0]?.currency || createdOrder?.items?.[0]?.currency || 'SDG';

  const handleCaptureLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus('error');
      return;
    }

    setLocStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
        });
        setLocStatus('success');
      },
      () => {
        setLocStatus('error');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const buildWhatsappSummary = (orderData) => {
    const itemsText = orderData.items
      .map(
        (item) =>
          `• ${item.title} (مقاس: ${item.size} × ${item.quantity}) - ${(
            item.unitPrice * item.quantity
          ).toLocaleString()} ${item.currency || 'SDG'}`
      )
      .join('\n');

    const mapLink = orderData.location
      ? `\n📍 الموقع: https://maps.google.com/?q=${orderData.location.lat},${orderData.location.lng}`
      : '';

    const notesText = orderData.notes ? `\n📝 ملاحظات: ${orderData.notes}` : '';

    return [
      `مرحباً MSM Store 👋`,
      `تم تسجيل طلب جديد #${orderData.order_number || ''}`,
      `👤 الاسم: ${orderData.customer_name}`,
      `📞 واتساب: ${orderData.phone_whatsapp}`,
      `🏙️ المدينة / المنطقة: ${orderData.city} - ${orderData.area}${mapLink}`,
      `\n🛍️ المنتجات:\n${itemsText}`,
      `\n💰 المجموع: ${Number(orderData.total_amount).toLocaleString()} ${
        orderData.items?.[0]?.currency || 'SDG'
      }${notesText}`,
    ].join('\n');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('السلة فارغة، أضف منتجاً أولاً.');
      return;
    }

    if (!customerName.trim() || !phoneWhatsapp.trim() || !city.trim() || !area.trim()) {
      setErrorMsg('يرجى إكمال الحقول المطلوبة: الاسم، رقم واتساب، المدينة، والمنطقة.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        customer_name: customerName.trim(),
        phone_whatsapp: phoneWhatsapp.trim(),
        city: city.trim(),
        area: area.trim(),
        location,
        notes: notes.trim() || null,
        items,
        total_amount: totalAmount,
        status: 'pending',
      };

      const { data, error } = await supabase
        .from('orders')
        .insert([payload])
        .select()
        .single();

      if (error) throw error;

      setCreatedOrder(data);
      clearCart();
    } catch (err) {
      console.error('Order submit error:', err);
      setErrorMsg('تعذر إرسال الطلب حالياً. تأكد من الاتصال وحاول مرة أخرى.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (createdOrder) {
    const whatsappMessage = encodeURIComponent(buildWhatsappSummary(createdOrder));
    const whatsappUrl = STORE_WHATSAPP_NUMBER
      ? `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${whatsappMessage}`
      : `https://wa.me/?text=${whatsappMessage}`;

    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-border-subtle bg-surface p-6 text-center shadow-card">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <h2 className="text-xl font-extrabold text-ink">تم استلام طلبك بنجاح!</h2>
        <p className="mt-1 text-sm text-ink-muted">
          رقم الطلب: <span className="font-extrabold text-primary">#{createdOrder.order_number}</span>
        </p>

        <div className="mt-5 space-y-1.5 rounded-xl border border-border-subtle bg-surface-muted p-4 text-right text-xs">
          <p className="font-bold text-ink">الاسم: {createdOrder.customer_name}</p>
          <p className="text-ink-muted">
            الموقع: {createdOrder.city} — {createdOrder.area}
          </p>
          <p className="font-extrabold text-primary">
            الإجمالي: {Number(createdOrder.total_amount).toLocaleString()} {currency}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover"
          >
            <MessageCircle className="h-4 w-4" />
            <span>إرسال ملخص الطلب على واتساب</span>
          </a>

          <button
            type="button"
            onClick={onBackToStore}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border-subtle bg-surface py-2.5 text-sm font-bold text-ink transition hover:bg-surface-muted"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة إلى المتجر</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-surface p-5 shadow-card sm:p-6">
      <div className="mb-5 flex items-center justify-between border-b border-border-subtle pb-4">
        <div>
          <h2 className="text-lg font-extrabold text-ink">إتمام الطلب السريع</h2>
          <p className="text-xs text-ink-muted">بدون إنشاء حساب — يُطبع حسب الطلب</p>
        </div>
        <button
          type="button"
          onClick={onBackToStore}
          className="flex items-center gap-1.5 rounded-xl border border-border-subtle px-3 py-2 text-xs font-bold text-ink transition hover:bg-surface-muted"
        >
          <ArrowRight className="h-3.5 w-3.5" />
          <span>رجوع</span>
        </button>
      </div>

      <div className="mb-5 space-y-2 rounded-xl border border-border-subtle bg-surface-muted p-4">
        <div className="text-xs font-bold text-ink">ملخص المنتجات ({items.length}):</div>
        {items.map((item) => (
          <div
            key={`${item.productId}-${item.size}`}
            className="flex items-center justify-between text-xs text-ink-muted"
          >
            <span>
              <strong className="text-ink">{item.title}</strong> — مقاس {item.size} × {item.quantity}
            </span>
            <span className="font-bold text-ink">
              {(item.unitPrice * item.quantity).toLocaleString()} {item.currency || currency}
            </span>
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-border-subtle pt-2 text-sm font-extrabold text-primary">
          <span>المجموع</span>
          <span>
            {totalAmount.toLocaleString()} {currency}
          </span>
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              الاسم الكامل *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="الاسم الكامل"
              className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              رقم الهاتف / واتساب *
            </label>
            <input
              type="tel"
              required
              value={phoneWhatsapp}
              onChange={(e) => setPhoneWhatsapp(e.target.value)}
              placeholder="مثال: 2499XXXXXXXX"
              className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              المدينة *
            </label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="المدينة"
              className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-ink">
              المنطقة / الحي *
            </label>
            <input
              type="text"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="المنطقة أو الحي"
              className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
            />
          </div>
        </div>

        <div className="rounded-xl border border-border-subtle bg-surface-muted/60 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs">
              <p className="font-bold text-ink">تحديد الموقع الجغرافي (اختياري)</p>
              <p className="text-ink-muted">يساعدنا في تسهيل التسليم بدقة</p>
            </div>
            <button
              type="button"
              onClick={handleCaptureLocation}
              disabled={locStatus === 'loading'}
              className="flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary-soft px-3 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white"
            >
              {locStatus === 'loading' ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <MapPin className="h-3.5 w-3.5" />
              )}
              <span>
                {locStatus === 'success' ? 'تم تحديد الموقع' : 'التقاط موقعي'}
              </span>
            </button>
          </div>

          {locStatus === 'success' && location && (
            <p className="mt-2 text-[11px] font-semibold text-primary">
              الإحداثيات: {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
            </p>
          )}
          {locStatus === 'error' && (
            <p className="mt-2 text-[11px] text-red-600">
              تعذر التقاط الموقع. يمكنك إكمال الطلب بكتابة المدينة والمنطقة بوضوح.
            </p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-ink">
            ملاحظات إضافية (اختياري)
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="أي ملاحظات حول المقاس أو وقت التسليم..."
            className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>جاري تأكيد الطلب...</span>
            </>
          ) : (
            <span>تأكيد وإرسال الطلب</span>
          )}
        </button>
      </form>
    </div>
  );
}