import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { AppProvider } from './context/AppContext';

// Eager load LandingPage for fastest LCP
import LandingPage from './pages/public/LandingPage';

// Lazy-load secondary routes for optimal code splitting & INP
const FeaturesPage = lazy(() => import('./pages/public/FeaturesPage'));
const KnowledgeHubPage = lazy(() => import('./pages/public/KnowledgeHubPage'));
const ArticleDetailPage = lazy(() => import('./pages/public/ArticleDetailPage'));
const DistrictGuidePage = lazy(() => import('./pages/public/DistrictGuidePage'));
const AboutPage = lazy(() => import('./pages/public/AboutPage'));
const ContactPage = lazy(() => import('./pages/public/ContactPage'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));

const RegisterPage = lazy(() => import('./pages/app/RegisterPage'));
const LoginPage = lazy(() => import('./pages/app/LoginPage'));
const DashboardPage = lazy(() => import('./pages/app/DashboardPage'));
const CropDoctorPage = lazy(() => import('./pages/app/CropDoctorPage'));
const IrrigationAdvisorPage = lazy(() => import('./pages/app/IrrigationAdvisorPage'));
const MandiIntelligencePage = lazy(() => import('./pages/app/MandiIntelligencePage'));
const SeedFertilizerPage = lazy(() => import('./pages/app/SeedFertilizerPage'));
const AssistantPage = lazy(() => import('./pages/app/AssistantPage'));
const CropCalendarPage = lazy(() => import('./pages/app/CropCalendarPage'));
const HistoryPage = lazy(() => import('./pages/app/HistoryPage'));
const ProfilePage = lazy(() => import('./pages/app/ProfilePage'));

function PageFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F7F0] text-[#123C2A] font-semibold">
      Loading KisanMitra AI...
    </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <AppProvider>
        <BrowserRouter>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              {/* Public SEO Pages */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/ai-crop-doctor" element={<CropDoctorPage />} />
              <Route path="/smart-irrigation" element={<IrrigationAdvisorPage />} />
              <Route path="/mandi-price-intelligence" element={<MandiIntelligencePage />} />
              <Route path="/seed-fertilizer-advisor" element={<SeedFertilizerPage />} />
              <Route path="/agriculture-knowledge" element={<KnowledgeHubPage />} />
              <Route path="/agriculture-knowledge/:slug" element={<ArticleDetailPage />} />
              <Route path="/bihar/:district" element={<DistrictGuidePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />

              {/* Farmer App & Account Routes */}
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/calendar" element={<CropCalendarPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/profile" element={<ProfilePage />} />

              {/* 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AppProvider>
    </HelmetProvider>
  );
}
