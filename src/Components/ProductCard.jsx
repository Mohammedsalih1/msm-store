import { useState } from 'react';
import { Check, Plus, Minus, ShoppingBag } from 'lucide-react';
// import { useCart } from '../context/CartContext';
import { useCart } from '../context/CardContext';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const availableSizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : ['S', 'M', 'L', 'XL', '2XL'];

  const [selectedSize, setSelectedSize] = useState(availableSizes[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const handleAdd = () => {
    addToCart(product, selectedSize, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-primary/40">
      <div>
        {/* صورة المنتج */}
        <div className="relative aspect-square w-full overflow-hidden bg-surface-muted">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.title}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-medium text-ink-muted">
              صورة المنتج قريبًا
            </div>
          )}

          {product.badge && (
            <span className="absolute top-3 right-3 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold text-primary">
              {product.badge}
            </span>
          )}
        </div>

        {/* تفاصيل المنتج */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-bold leading-snug text-ink">
              {product.title}
            </h3>
            <span className="shrink-0 rounded-lg bg-primary-soft px-2.5 py-1 text-sm font-extrabold text-primary">
              {Number(product.price).toLocaleString()} {product.currency || 'SDG'}
            </span>
          </div>

          {product.subtitle && (
            <p className="mt-1 text-xs font-medium text-ink-muted">
              {product.subtitle}
            </p>
          )}

          {product.description && (
            <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
              {product.description}
            </p>
          )}

          {/* اختيار المقاس */}
          <div className="mt-4">
            <span className="mb-2 block text-xs font-bold text-ink">
              المقاس:
            </span>
            <div className="flex flex-wrap gap-2">
              {availableSizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`h-8 cursor-pointer min-w-10 rounded-lg border text-xs font-bold transition ${
                      isSelected
                        ? 'border-primary bg-primary text-white shadow-sm'
                        : 'border-border-subtle bg-surface-muted text-ink hover:border-primary/50'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* اختيار الكمية */}
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs font-bold text-ink">الكمية:</span>
            <div className="flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-muted p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-ink transition hover:bg-surface"
                aria-label="تقليل الكمية"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-6 text-center text-sm font-bold text-ink">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-ink transition hover:bg-surface"
                aria-label="زيادة الكمية"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* زر الإضافة للسلة */}
      <div className="border-t border-border-subtle p-4 pt-3">
        <button
          type="button"
          onClick={handleAdd}
          className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition ${
            addedFeedback
              ? 'bg-emerald-600 text-white'
              : 'bg-primary text-white shadow-primary hover:bg-primary-hover'
          }`}
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4" />
              <span>تمت الإضافة للسلة</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              <span>أضف إلى السلة</span>
            </>
          )}
        </button>

        {/* {product.print_note && (
          <p className="mt-2 text-center text-[11px] text-ink-muted">
            {product.print_note}
          </p>
        )} */}
      </div>
    </article>
  );
}