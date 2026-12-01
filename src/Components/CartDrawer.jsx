import { useEffect, useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowLeft } from 'lucide-react';
// import { useCart } from '../context/CartContext';
import { useCart } from '../context/CardContext';

export default function CartDrawer({ isOpen, onClose, onProceedToCheckout }) {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItems,
    totalAmount,
  } = useCart();

  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      const frame = requestAnimationFrame(() => {
        setIsVisible(true);
      });
      return () => cancelAnimationFrame(frame);
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => {
        setShouldRender(false);
      }, 220);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!shouldRender) return null;

  const currency = items[0]?.currency || 'SDG';

  return (
    <div
      className={`fixed inset-x-0 bottom-0 top-[69px] z-50 transition-opacity duration-200 ease-out ${
        isVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="سلة الطلبات"
    >
      {/* خلفية خفيفة في الديسكتوب فقط */}
      <div
        onClick={onClose}
        className={`hidden md:block fixed inset-x-0 bottom-0 top-[69px] bg-ink/20 transition-opacity duration-200 ${
          isVisible ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* السلة: في الموبايل تغطي كامل المساحة تحت الـ Navbar، وفي الديسكتوب مربعة متوسطة تحت وجمب زر السلة */}
      <div className="relative mx-auto h-full w-full max-w-6xl px-0 md:px-4 md:pt-2.5">
        <section
          className={`flex h-full w-full flex-col justify-between bg-[#eee] transition-all duration-200 ease-out md:ms-auto md:h-[430px] md:w-[400px] md:rounded-2xl md:border md:border-border-subtle md:shadow-xl ${
            isVisible
              ? 'translate-y-0 scale-100 opacity-100'
              : '-translate-y-2 md:scale-95 opacity-0'
          }`}
        >
          {/* رأس السلة */}
          <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <ShoppingBag className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-ink">سلة الطلبات</h2>
                <p className="text-[11px] font-medium text-ink-muted">
                  {totalItems > 0 ? `${totalItems} قطعة` : 'السلة فارغة'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center cursor-pointer justify-center rounded-lg border border-border-subtle text-ink-muted transition hover:bg-surface-muted hover:text-ink"
              aria-label="إغلاق السلة"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* محتوى السلة */}
          <div className="flex-1 overflow-y-auto px-4 py-3">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="mb-2.5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <p className="text-sm font-bold text-ink">سلتك فاضية لسه</p>
                <p className="mt-1 text-xs text-ink-muted">
                  أضف تيشيرت وحدد مقاسك للبدء.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.size}`}
                    className="flex gap-3 rounded-xl border border-border-subtle bg-surface-muted/70 p-2.5"
                  >
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border-subtle bg-surface">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[11px] font-extrabold text-primary">
                          MSM
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="line-clamp-1 text-xs font-bold text-ink">
                            {item.title}
                          </h3>
                          <span className="mt-0.5 inline-block rounded bg-primary-soft px-1.5 py-0.5 text-[10px] font-bold text-primary">
                            {item.size}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.size)}
                          className="rounded cursor-pointer p-1 text-ink-muted transition hover:text-red-600"
                          aria-label="حذف"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-1.5 flex items-center justify-between">
                        <div className="flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-1 py-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.size, item.quantity - 1)
                            }
                            className="flex cursor-pointer h-5 w-5 items-center justify-center rounded text-ink hover:bg-surface-muted"
                            aria-label="تقليل الكمية"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold text-ink">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.size, item.quantity + 1)
                            }
                            className="flex h-5 cursor-pointer w-5 items-center justify-center rounded text-ink hover:bg-surface-muted"
                            aria-label="زيادة الكمية"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-xs font-extrabold text-ink">
                          {(item.unitPrice * item.quantity).toLocaleString()} {item.currency || currency}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* تذييل السلة */}
          {items.length > 0 && (
            <div className="border-t border-border-subtle bg-surface px-4 py-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink-muted">المجموع:</span>
                <span className="text-sm font-extrabold text-primary">
                  {totalAmount.toLocaleString()} {currency}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearCart}
                  className="rounded-xl cursor-pointer border border-border-subtle px-3 py-2 text-xs font-bold text-ink-muted transition hover:text-red-600"
                >
                  تفريغ
                </button>

                <button
                  type="button"
                  onClick={onProceedToCheckout}
                  className="flex cursor-pointer flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-2 text-xs font-bold text-white shadow-primary transition hover:bg-primary-hover"
                >
                  <span>إتمام الطلب</span>
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}