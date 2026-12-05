import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, Sparkles, UserCheck } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';

export default function LoginPage() {
  const { login, loginDemo, t } = useApp();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('9876543210');
  const [pin, setPin] = useState('1234');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(phone, pin);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed. Try the Demo Farmer button below.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setLoading(true);
    await loginDemo();
    navigate('/dashboard');
  };

  return (
    <PublicLayout>
      <SeoHead
        title="Farmer Login & Demo Access — KisanMitra AI"
        description="Log in to KisanMitra AI or launch the pre-configured Bihar Demo Farmer account."
        canonicalPath="/login"
        noindex
      />

      <section className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="km-card p-6 sm:p-8 space-y-6">
          <div>
            <h1 className="text-2xl font-extrabold text-[#123C2A]">{t.auth.loginTitle}</h1>
            <p className="text-sm text-[#4A5550] mt-1">{t.auth.loginSub}</p>
          </div>

          <div className="rounded-2xl bg-[#EEF5F1] border border-[#2E8B57]/25 p-4 space-y-3">
            <div className="flex items-start gap-2.5">
              <UserCheck className="h-5 w-5 text-[#2E8B57] shrink-0 mt-0.5" />
              <div className="text-xs text-[#123C2A]">
                <p className="font-bold text-sm">{t.auth.demoBoxTitle}</p>
                <p className="text-[#4A5550] mt-0.5">{t.auth.demoBoxSub}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDemo}
              disabled={loading}
              className="km-btn-accent w-full py-2.5 text-sm"
            >
              <Sparkles className="h-4 w-4" /> {t.auth.demoBtn}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-800">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="login-phone" className="km-label">
                {t.auth.phoneLabel}
              </label>
              <input
                id="login-phone"
                type="tel"
                required
                className="km-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="login-pin" className="km-label">
                {t.auth.pinLabel}
              </label>
              <input
                id="login-pin"
                type="password"
                required
                className="km-input"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
              />
            </div>
            <button type="submit" disabled={loading} className="km-btn-primary w-full">
              <LogIn className="h-4 w-4" /> {loading ? t.auth.signingIn : t.auth.loginBtn}
            </button>
          </form>

          <p className="text-center text-sm text-[#4A5550]">
            {t.auth.newToApp}{' '}
            <Link to="/register" className="font-bold text-[#123C2A] underline">
              {t.auth.createProfileLink}
            </Link>
          </p>
        </div>
      </section>
    </PublicLayout>
  );
}
