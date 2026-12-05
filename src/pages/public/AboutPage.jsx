import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, WifiOff, Sprout, ArrowRight } from 'lucide-react';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';

export default function AboutPage() {
  const { language, t } = useApp();
  const isHi = language === 'hi';
  return (
    <PublicLayout>
      <SeoHead
        title="About KisanMitra AI — Built for Honest AgriTech in Bihar"
        description="Learn how KisanMitra AI supports Bihar's small and marginal farmers with offline-first design, transparent demo vs live feeds, and KVK-aligned AI guidance."
        canonicalPath="/about"
        keywords={['KisanMitra AI', 'agriculture technology Bihar', 'farmer assistance platform']}
      />

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 space-y-8">
        <div className="space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#2E8B57]">
            {t.nav.about}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#123C2A]">
            {t.publicPages.aboutTitle}
          </h1>
          <p className="text-base text-[#4A5550] leading-relaxed">
            {isHi
              ? 'हर मौसम में बिहार के किसान बुवाई से बिक्री तक कई महत्वपूर्ण निर्णय लेते हैं। किसानमित्र AI इन सभी उपकरणों को एक हल्के, ऑफ़लाइन-सक्षम वेब ऐप में लाता है।'
              : 'Every season, farmers in Bihar make critical decisions across sourcing, growing, and selling—often with incomplete market visibility, irregular rainfall, and patchy rural connectivity. KisanMitra AI brings these tools into one lightweight, offline-capable web application.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            {
              icon: Sprout,
              title: isHi ? 'संपूर्ण फसल चक्र' : 'Full Crop Lifecycle',
              desc: isHi
                ? 'प्रमाणित बीज और मृदा स्वास्थ्य कार्ड सलाह से लेकर पत्ती रोग जांच और मंडी भाव तुलना तक।'
                : 'From certified seed planning and Soil Health Card reminders to leaf disease screening and mandi price comparison.',
            },
            {
              icon: ShieldCheck,
              title: isHi ? 'AI पारदर्शिता' : 'AI Transparency',
              desc: isHi
                ? 'लाइव Gemini AI, लाइव मौसम और डेमो सिमुलेशन को हमेशा अलग-अलग दिखाता है।'
                : 'Clearly separates live Gemini AI, live weather feeds, and Demo simulation mode. Never pretends sample numbers are live.',
            },
            {
              icon: WifiOff,
              title: isHi ? 'ऑफ़लाइन-प्रथम PWA' : 'Offline-First PWA',
              desc: isHi
                ? 'प्रोफ़ाइल, रिपोर्ट, कैलेंडर और गाइड फोन में सहेजे रहते हैं ताकि बिना नेटवर्क भी काम न रुके।'
                : 'Caches profiles, reports, crop calendars, and Knowledge Hub guides locally so field work continues when signal drops.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="km-card p-5 space-y-2">
              <Icon className="h-6 w-6 text-[#2E8B57]" />
              <h2 className="text-lg font-extrabold text-[#123C2A]">{title}</h2>
              <p className="text-sm text-[#4A5550] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="km-card p-6 space-y-3 bg-[#EEF5F1]/60">
          <h2 className="text-xl font-extrabold text-[#123C2A]">
            {isHi ? 'कृषि सुरक्षा और विशेषज्ञ पुष्टि' : 'Agricultural Safety & Expert Verification'}
          </h2>
          <p className="text-sm text-[#1E2421] leading-relaxed">
            {isHi
              ? 'किसानमित्र AI एक सहायक सलाहकार मंच है। रासायनिक कीटनाशक या खाद की मात्रा बदलने से पहले अपने नजदीकी कृषि विज्ञान केंद्र (KVK) या प्रखंड कृषि अधिकारी से सलाह अवश्य लें।'
              : 'KisanMitra AI is an educational and decision-support companion. Before applying chemical pesticides or changing fertilizer dosages, farmers are always advised to verify recommendations with their local Krishi Vigyan Kendra (KVK), Block Agriculture Officer, or Soil Health Card report.'}
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link to="/register" className="km-btn-primary text-sm py-2.5">
              {t.auth.onboardingTitle} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="km-btn-outline text-sm py-2.5">
              {t.nav.contact}
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
