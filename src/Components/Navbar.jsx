import { ShoppingBag, Terminal } from 'lucide-react';
// import { useCart } from '../context/CartContext';
import { useCart } from '../context/CardContext';

export default function Navbar({ onOpenCart }) {
  const { totalItems } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        {/* هوية MSM Store المستلهمة من MSM Technology */}
        <a href="#" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white shadow-primary transition duration-200 group-hover:bg-primary-hover">
            <Terminal className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="flex justify-center items-center gap-0.5 text-base font-extrabold tracking-wide text-ink">
             <span className='font-bold text-primary text-3xl'>{"{"}</span>MSM STORE <span className='font-bold text-primary text-3xl'>{"}"}</span>
            </span>
            {/* <span className="block text-[11px] font-medium text-ink-muted">
              MSM Technology
            </span> */}
          </div>
        </a>

        {/* زر السلة */}
        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex cursor-pointer items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-white shadow-primary transition hover:bg-primary-hover active:scale-[0.99]"
        >
          <ShoppingBag className="h-4 w-4" />
          <span>السلة</span>
          {totalItems > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-xs font-extrabold text-primary">
              {totalItems}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}