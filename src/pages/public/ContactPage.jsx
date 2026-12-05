import React, { useState } from 'react';
import { PhoneCall, Send, CheckCircle2 } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';

export default function ContactPage() {
  const { isOnline, enqueueOfflineAction, language, t } = useApp();
  const isHi = language === 'hi';
  const [form, setForm] = useState({ name: '', contact: '', district: 'Nalanda', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setDone('');
    setSubmitting(true);
    try {
      if (!isOnline) {
        await enqueueOfflineAction({
          type: 'contact',
          label: 'Contact support message',
          payload: form,
        });
        setDone('Saved offline. Your message will be sent automatically when you reconnect.');
        setForm({ name: '', contact: '', district: 'Nalanda', message: '' });
        return;
      }
      const res = await api.submitContact(form);
      setDone(res.confirmation);
      setForm({ name: '', contact: '', district: 'Nalanda', message: '' });
    } catch (err) {
      setError(err.message || 'Could not send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <SeoHead
        title="Contact KisanMitra AI & Bihar Farmer Helpline References"
        description="Reach the KisanMitra AI team for feedback, KVK partnerships, or support, and access India's official Kisan Call Centre helpline."
        canonicalPath="/contact"
      />

      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-5">
          <h1 className="text-3xl font-extrabold text-[#123C2A]">{t.publicPages.contactTitle}</h1>
          <p className="text-sm text-[#4A5550] leading-relaxed">
            {isHi
              ? 'किसानमित्र AI पर सुझाव, भाषा सुधार या खाता सेटअप में सहायता के लिए नीचे संदेश भेजें।'
              : 'Have feedback on KisanMitra AI, want to add Hindi or regional improvements, or need assistance setting up your farm profile? Write to us below.'}
          </p>

          <div className="km-card p-5 space-y-2 bg-[#123C2A] text-[#F8F7F0]">
            <div className="flex items-center gap-2 text-[#F4C542] font-bold text-sm">
              <PhoneCall className="h-4 w-4" />{' '}
              {isHi ? 'आधिकारिक किसान कॉल सेंटर (भारत)' : 'Official Kisan Call Centre (India)'}
            </div>
            <p className="text-2xl font-extrabold text-white">1800-180-1551</p>
            <p className="text-xs text-[#D4E6DC]">
              {isHi
                ? 'बिहार भर में प्रमाणित कृषि और सरकारी योजना जानकारी के लिए टोल-फ्री हेल्पलाइन (सुबह 6 बजे – रात 10 बजे)।'
                : 'Toll-free Ministry of Agriculture helpline (6 AM – 10 PM) for verified agronomic and government scheme queries across Bihar.'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="km-card p-6 sm:p-8 lg:col-span-7 space-y-4">
          {done && (
            <div className="rounded-xl bg-leaf-100 border border-leaf-500/30 p-4 flex items-center gap-2 text-sm font-semibold text-forest-800">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{done}</span>
            </div>
          )}
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-800">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="c-name" className="km-label">
              Your Name *
            </label>
            <input
              id="c-name"
              required
              className="km-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="c-contact" className="km-label">
                Mobile Number or Email *
              </label>
              <input
                id="c-contact"
                required
                className="km-input"
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="c-district" className="km-label">
                District
              </label>
              <select
                id="c-district"
                className="km-input"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              >
                {['Patna', 'Nalanda', 'Muzaffarpur', 'Darbhanga', 'Gaya', 'Purnia', 'Bhagalpur', 'Samastipur', 'Other'].map(
                  (d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="c-msg" className="km-label">
              Message *
            </label>
            <textarea
              id="c-msg"
              required
              rows={4}
              className="km-input"
              placeholder="Share your feedback, district crop need, or support request..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
            />
          </div>

          <button type="submit" disabled={submitting} className="km-btn-primary">
            <Send className="h-4 w-4" />
            {submitting ? (isHi ? 'भेजा जा रहा है...' : 'Sending...') : t.publicPages.sendMsg}
          </button>
        </form>
      </section>
    </PublicLayout>
  );
}
