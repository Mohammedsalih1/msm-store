import { useState } from 'react';
import { Lock, Mail, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export default function AdminLogin({ onBackToStore }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !password) {
      setErrorMsg('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMsg('بيانات الدخول غير صحيحة أو الحساب غير مفعّل.');
      }
    } catch (err) {
      console.error('Admin login error:', err);
      setErrorMsg('حدث خطأ أثناء محاولة تسجيل الدخول.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-border-subtle bg-surface p-6 shadow-card sm:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-ink">دخول لوحة الإدارة</h1>
            <p className="text-xs text-ink-muted">MSM Store • Admin Access</p>
          </div>
        </div>

        {onBackToStore && (
          <button
            type="button"
            onClick={onBackToStore}
            className="flex items-center gap-1 rounded-xl border border-border-subtle px-3 py-1.5 text-xs font-bold text-ink-muted transition hover:bg-surface-muted hover:text-ink"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>المتجر</span>
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-bold text-ink">
            البريد الإلكتروني
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="email"
              required
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@msm-store.dev"
              className="w-full rounded-xl border border-border-subtle bg-surface-muted py-2.5 pr-10 pl-3.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-ink">
            كلمة المرور
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="password"
              required
              dir="ltr"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-border-subtle bg-surface-muted py-2.5 pr-10 pl-3.5 text-sm text-ink outline-none transition focus:border-primary focus:bg-surface"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-bold text-white shadow-primary transition duration-200 hover:bg-primary-hover disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>جاري التحقق...</span>
            </>
          ) : (
            <span>تسجيل الدخول</span>
          )}
        </button>
      </form>
    </div>
  );
}