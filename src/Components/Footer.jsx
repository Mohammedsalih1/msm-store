import { MessageCircle, ShieldCheck, Sparkles, ArrowUpLeft, Terminal } from 'lucide-react';

const STORE_WHATSAPP = import.meta.env.VITE_STORE_WHATSAPP || '';
const WHATSAPP_URL = STORE_WHATSAPP
  ? `https://wa.me/${STORE_WHATSAPP}`
  : 'https://wa.me/';

export default function Footer({ onNavigateSection, onOpenAdmin }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="mt-16 border-t border-border-subtle bg-surface text-ink">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* الهوية والتعريف */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-primary transition duration-200 group-hover:bg-primary-hover">
                <Terminal className="h-5 w-5" />
                </div>
              <div>
                <p className="text-base font-extrabold tracking-tight text-ink">
                  MSM Store
                </p>
                <p className="text-xs font-medium text-ink-muted">
                  تصاميم المطورين
                </p>
              </div>
            </div>

            <p className="max-w-md text-xs leading-relaxed text-ink-muted">
              قطع مريحة وتصاميم برمجية نظيفة مستوحاة من شغف الكود، الواجهات الحديثة،
              وأدوات التطوير اليومية مع تجربة طلب مباشرة وسريعة.
            </p>

            {/* <div className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface-muted px-3 py-1.5 text-[11px] font-bold text-ink">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>طباعة حسب الطلب • دفع وتأكيد مباشر</span>
            </div> */}
          </div>

          {/* روابط سريعة */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold text-ink">روابط سريعة</h3>
            <ul className="space-y-2 text-xs font-medium text-ink-muted">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection?.('products')}
                  className="cursor-pointer transition hover:text-primary"
                >
                  تصفح التصاميم
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection?.('categories')}
                  className="cursor-pointer transition hover:text-primary"
                >
                  التصنيفات التقنية
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={scrollToTop}
                  className="inline-flex cursor-pointer items-center gap-1 transition hover:text-primary"
                >
                  <span>العودة للأعلى</span>
                  <ArrowUpLeft className="h-3.5 w-3.5" />
                </button>
              </li>
            </ul>
          </div>

          {/* التواصل والدعم */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold text-ink">التواصل والطلبات</h3>
            <div className="space-y-2.5 text-xs text-ink-muted">
              <p className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 shrink-0 text-primary" />
                <span>تأكيد الطلب ومتابعة التجهيز عبر واتساب</span>
              </p>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-primary/25 px-3.5 py-2 font-bold text-white transition bg-primary hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                <span>تواصل معنا على واتساب</span>
              </a>
            </div>
          </div>
        </div>

        {/* الشريط السفلي */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border-subtle pt-6 text-xs text-ink-muted sm:flex-row">
          <p>© {new Date().getFullYear()} MSM Store. جميع الحقوق محفوظة.</p>

          {/* <button
            type="button"
            onClick={onOpenAdmin}
            className="cursor-pointer font-bold text-ink-muted transition hover:text-primary"
          >
            لوحة الإدارة
          </button> */}
        </div>
      </div>
    </footer>
  );
}