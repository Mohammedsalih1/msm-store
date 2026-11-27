import { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Loader2,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

const DEFAULT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const BUCKET_NAME = 'Products-images';

const emptyForm = {
  slug: '',
  title: '',
  subtitle: '',
  description: '',
  badge: '',
  price: '',
  currency: 'SDG',
  sizes: ['S', 'M', 'L', 'XL'],
  image_url: '',
  is_active: true,
};

const createSlug = (text = '') => {
    const base = text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
    return `${base || 'msm-tee'}-${Date.now().toString(36)}`;
  };

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState({ type: '', text: '' });

  const loadProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (err) {
      console.error('Load products error:', err);
      setMessage({ type: 'error', text: 'تعذر جلب المنتجات من قاعدة البيانات.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const toggleSize = (size) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(size);
      const nextSizes = exists
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size];
      return {
        ...prev,
        sizes: nextSizes.length > 0 ? nextSizes : ['M'],
      };
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setMessage({ type: '', text: '' });

    try {
      const ext = file.name.split('.').pop() || 'png';
      const filePath = `tees/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(filePath);

      setForm((prev) => ({ ...prev, image_url: urlData.publicUrl }));
      setMessage({ type: 'success', text: 'تم رفع الصورة بنجاح.' });
    } catch (err) {
      console.error('Upload error:', err);
      setMessage({
        type: 'error',
        text: 'تعذر رفع الصورة. تأكد من صلاحيات Bucket (Products-images).',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleEditClick = (product) => {
    setEditingId(product.id);
    setForm({
        slug: product.slug || '',
        title: product.title || '',
      title: product.title || '',
      subtitle: product.subtitle || '',
      description: product.description || '',
      badge: product.badge || '',
      price: product.price ?? '',
      currency: product.currency || 'SDG',
      sizes:
        Array.isArray(product.sizes) && product.sizes.length > 0
          ? product.sizes
          : ['S', 'M', 'L', 'XL'],
      image_url: product.image_url || '',
      is_active: product.is_active ?? true,
    });
    setMessage({ type: '', text: '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage({ type: '', text: '' });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!form.title.trim() || Number(form.price) <= 0) {
      setMessage({
        type: 'error',
        text: 'يرجى إدخال اسم التيشيرت وسعر صحيح أكبر من صفر.',
      });
      return;
    }

    setSaving(true);
    try {
        const payload = {
            slug: editingId ? form.slug || createSlug(form.title) : createSlug(form.title),
            title: form.title.trim(),
            subtitle: form.subtitle.trim() || null,
            description: form.description.trim() || null,
            badge: form.badge.trim() || null,
            price: Number(form.price),
            currency: form.currency.trim() || 'SDG',
            sizes: form.sizes,
            image_url: form.image_url.trim() || null,
            is_active: form.is_active,
          };

      if (editingId) {
        const { error } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingId);
        if (error) throw error;
        setMessage({ type: 'success', text: 'تم تحديث بيانات المنتج بنجاح.' });
      } else {
        const { error } = await supabase.from('products').insert([payload]);
        if (error) throw error;
        setMessage({ type: 'success', text: 'تمت إضافة المنتج الجديد للمتجر.' });
      }

      handleCancelEdit();
      await loadProducts();
    } catch (err) {
      console.error('Save product error:', err);
      setMessage({
        type: 'error',
        text: 'حدث خطأ أثناء حفظ المنتج. راجع سياسات RLS في جدول products.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (product) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_active: !product.is_active })
        .eq('id', product.id);
      if (error) throw error;
      await loadProducts();
    } catch (err) {
      console.error('Toggle active error:', err);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm('هل أنت متأكد من حذف هذا المنتج نهائياً؟');
    if (!confirmed) return;

    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      if (editingId === id) handleCancelEdit();
      await loadProducts();
    } catch (err) {
      console.error('Delete product error:', err);
      setMessage({ type: 'error', text: 'تعذر حذف المنتج.' });
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* نموذج إضافة / تعديل منتج */}
      <section className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-card lg:col-span-5">
        <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
          <h2 className="text-base font-extrabold text-ink">
            {editingId ? 'تعديل منتج موجود' : 'إضافة تيشيرت جديد'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="flex items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1 text-xs font-bold text-ink-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" />
              <span>إلغاء</span>
            </button>
          )}
        </div>

        {message.text && (
          <div
            className={`mb-4 rounded-xl border px-3.5 py-2.5 text-xs font-bold ${
              message.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            {message.text}
          </div>
        )}

        <form onSubmit={handleSaveProduct} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-bold text-ink">
              اسم التيشيرت *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="مثال: Ship It Clean Tee"
              className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3 py-2 text-sm text-ink outline-none focus:border-primary focus:bg-surface"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-ink">
                السعر *
              </label>
              <input
                type="number"
                required
                min="1"
                step="any"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="15000"
                className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3 py-2 text-sm text-ink outline-none focus:border-primary focus:bg-surface"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">
                العملة
              </label>
              <input
                type="text"
                value={form.currency}
                onChange={(e) => setForm({ ...form, currency: e.target.value })}
                placeholder="SDG"
                className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3 py-2 text-sm text-ink outline-none focus:border-primary focus:bg-surface"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-ink">
                جملة قصيرة (Subtitle)
              </label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                placeholder="لأيام الكود والـ Deploy"
                className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3 py-2 text-xs text-ink outline-none focus:border-primary focus:bg-surface"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-ink">
                شارة مميزة (Badge)
              </label>
              <input
                type="text"
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                placeholder="الأكثر طلباً"
                className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3 py-2 text-xs text-ink outline-none focus:border-primary focus:bg-surface"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-ink">
              الوصف والقصة
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="وصف مختصر يبرز فكرة التصميم وإحساسه..."
              className="w-full rounded-xl border border-border-subtle bg-surface-muted px-3 py-2 text-xs text-ink outline-none focus:border-primary focus:bg-surface"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-bold text-ink">
              المقاسات المتاحة
            </span>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_SIZES.map((size) => {
                const active = form.sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={`h-8 min-w-10 rounded-lg border text-xs font-bold transition ${
                      active
                        ? 'border-primary bg-primary text-white'
                        : 'border-border-subtle bg-surface-muted text-ink'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* رفع الصورة إلى Products-images */}
          <div className="rounded-xl border border-border-subtle bg-surface-muted/60 p-3">
            <label className="mb-2 block text-xs font-bold text-ink">
              صورة التيشيرت
            </label>

            <div className="flex items-center gap-3">
              <label className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-primary/30 bg-primary-soft px-3 py-2 text-xs font-bold text-primary transition hover:bg-primary hover:text-white">
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{uploading ? 'جاري الرفع...' : 'رفع صورة'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              {form.image_url && (
                <img
                  src={form.image_url}
                  alt="معاينة"
                  className="h-12 w-12 rounded-lg border border-border-subtle object-cover"
                />
              )}
            </div>

            <input
              type="url"
              dir="ltr"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              placeholder="أو الصق رابط الصورة مباشرة..."
              className="mt-2.5 w-full rounded-xl border border-border-subtle bg-surface px-3 py-1.5 text-xs text-ink outline-none focus:border-primary"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-bold text-ink">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              className="h-4 w-4 accent-primary"
            />
            <span>معروض في المتجر للزبائن</span>
          </label>

          <button
            type="submit"
            disabled={saving || uploading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>{editingId ? 'حفظ التعديلات' : 'إضافة المنتج'}</span>
          </button>
        </form>
      </section>

      {/* قائمة المنتجات الحالية */}
      <section className="rounded-2xl border border-border-subtle bg-surface p-5 shadow-card lg:col-span-7">
        <div className="mb-4 flex items-center justify-between border-b border-border-subtle pb-3">
          <h2 className="text-base font-extrabold text-ink">
            المنتجات ({products.length})
          </h2>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-ink-muted">
            جاري تحميل المنتجات...
          </div>
        ) : products.length === 0 ? (
          <div className="py-10 text-center text-xs text-ink-muted">
            لا توجد منتجات بعد. أضف أول تيشيرت من النموذج المجاور.
          </div>
        ) : (
          <div className="space-y-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface-muted/60 p-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-border-subtle bg-surface">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] font-extrabold text-primary">
                        MSM
                      </div>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-sm font-bold text-ink">
                        {product.title}
                      </h3>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          product.is_active
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-zinc-200 text-zinc-700'
                        }`}
                      >
                        {product.is_active ? 'نشط' : 'مخفي'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-extrabold text-primary">
                      {Number(product.price).toLocaleString()} {product.currency || 'SDG'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(product)}
                    title={product.is_active ? 'إخفاء المنتج' : 'إظهار المنتج'}
                    className="rounded-lg border border-border-subtle bg-surface p-2 text-ink-muted transition hover:text-primary"
                  >
                    {product.is_active ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEditClick(product)}
                    title="تعديل"
                    className="rounded-lg border border-border-subtle bg-surface p-2 text-ink-muted transition hover:text-primary"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(product.id)}
                    title="حذف"
                    className="rounded-lg border border-border-subtle bg-surface p-2 text-ink-muted transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}