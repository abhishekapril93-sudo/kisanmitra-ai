import React, { useEffect, useState } from 'react';
import {
  Camera,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Download,
  Trash2,
  WifiOff,
  Stethoscope,
  ShieldAlert,
} from 'lucide-react';
import { AdaptiveLayout } from '../../components/layout/AdaptiveLayout';
import { AiModeBanner } from '../../components/layout/DemoBadge';
import { SeoHead } from '../../components/seo/SeoHead';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { offlineStore } from '../../utils/offlineStore';
import { trackEvent } from '../../utils/analytics';

const SAMPLE_LEAVES = [
  {
    id: 'leaf-blast',
    cropName: 'Paddy',
    label: 'Paddy Leaf (Blast Spots)',
    src: '/images/leaf-blast-sample.svg',
  },
  {
    id: 'wheat-rust',
    cropName: 'Wheat',
    label: 'Wheat Leaf (Yellow Rust)',
    src: '/images/wheat-rust-sample.svg',
  },
  {
    id: 'healthy-paddy',
    cropName: 'Paddy',
    label: 'Healthy Green Paddy Leaf',
    src: '/images/healthy-paddy-sample.svg',
  },
  {
    id: 'unclear-blur',
    cropName: 'Paddy',
    label: 'Blurry / Unclear Photo',
    src: '/images/unclear-blur-sample.svg',
  },
];

function compressImageToJpeg(imgSrc) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const maxDim = 900;
      const scale = Math.min(1, maxDim / Math.max(img.width || 480, img.height || 360));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round((img.width || 480) * scale);
      canvas.height = Math.round((img.height || 360) * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      resolve(dataUrl);
    };
    img.onerror = () => reject(new Error('Could not process image.'));
    img.src = imgSrc;
  });
}

function downloadReportTxt(report) {
  const lines = [
    'KISANMITRA AI — CROP HEALTH ADVISORY REPORT',
    `Date: ${new Date(report.createdAt || Date.now()).toLocaleString()}`,
    `Crop: ${report.cropName}`,
    `Image: ${report.imageLabel || 'Leaf Photo'}`,
    `Analysis Mode: ${report.mode === 'gemini' ? 'Live Gemini Vision AI' : 'Demo Simulation Mode'}`,
    '',
    `Possible Condition: ${report.diseaseName}`,
    `Confidence: ${Math.round((report.confidence || 0) * 100)}%`,
    `Uncertainty / Advisory Note: ${report.uncertaintyWarning || ''}`,
    '',
    'Visible Symptoms:',
    ...(report.symptoms || []).map((s) => `- ${s}`),
    '',
    'Suggested Preventive Measures:',
    ...(report.preventiveMeasures || []).map((p) => `- ${p}`),
    '',
    'Recommended Next Steps:',
    ...(report.nextSteps || []).map((n) => `- ${n}`),
    '',
    'Disclaimer: Verify diagnosis with your nearest Krishi Vigyan Kendra (KVK) before applying chemical treatments.',
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kisanmitra-crop-report-${report.cropName.toLowerCase().replace(/\s+/g, '-')}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function CropDoctorPage() {
  const { farmer, isOnline, showToast, t } = useApp();
  const [cropName, setCropName] = useState(farmer?.mainCrops?.[0] || 'Paddy');
  const [notes, setNotes] = useState('');
  const [previewUrl, setPreviewUrl] = useState(SAMPLE_LEAVES[0].src);
  const [imageBase64, setImageBase64] = useState('');
  const [sampleId, setSampleId] = useState(SAMPLE_LEAVES[0].id);
  const [imageLabel, setImageLabel] = useState(SAMPLE_LEAVES[0].label);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [reports, setReports] = useState([]);
  const [serverAiMode, setServerAiMode] = useState('demo');
  const [serverAiLabel, setServerAiLabel] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadReports() {
      const cached = await offlineStore.getReports();
      if (active && cached.length) setReports(cached);
      if (isOnline) {
        api
          .health()
          .then((h) => {
            if (!active) return;
            if (h.aiMode === 'gemini') {
              setServerAiMode('gemini');
              setServerAiLabel(`Connected to Google Gemini Vision (${h.geminiModel || 'gemini-2.5-flash'}).`);
            }
          })
          .catch(() => {});
      }
      if (farmer && isOnline) {
        try {
          const res = await api.getCropReports(farmer.id);
          if (active && res.reports) {
            setReports(res.reports);
            await offlineStore.setReports(res.reports);
          }
        } catch {
          // Use cached offline reports
        }
      }
    }
    loadReports();
    return () => {
      active = false;
    };
  }, [farmer, isOnline]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setSampleId('');
    setImageLabel(file.name);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const compressed = await compressImageToJpeg(reader.result);
        setPreviewUrl(compressed);
        setImageBase64(compressed);
      } catch (err) {
        setError(err.message);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSample = async (sample) => {
    setError('');
    setSampleId(sample.id);
    setCropName(sample.cropName);
    setImageLabel(sample.label);
    setPreviewUrl(sample.src);
    try {
      const compressed = await compressImageToJpeg(sample.src);
      setImageBase64(compressed);
    } catch {
      setImageBase64('');
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!isOnline) {
      setError(
        'Cloud AI image analysis requires an internet connection. Your saved crop health reports below remain accessible offline.'
      );
      return;
    }
    setError('');
    setAnalyzing(true);
    try {
      let encoded = imageBase64;
      if (!encoded && previewUrl) {
        encoded = await compressImageToJpeg(previewUrl).catch(() => '');
      }
      const { analysis } = await api.analyzeCrop({
        farmerId: farmer?.id,
        cropName,
        imageBase64: encoded,
        mimeType: 'image/jpeg',
        sampleId,
        imageLabel,
        notes,
        saveReport: Boolean(farmer?.id),
      });
      setResult(analysis);
      trackEvent('crop_doctor_scan', { crop: cropName, mode: analysis.mode });

      const updatedReports = [analysis, ...reports.filter((r) => r.id !== analysis.id)];
      setReports(updatedReports);
      await offlineStore.setReports(updatedReports);
      showToast('Crop analysis complete and saved for offline access.', 'success');
    } catch (err) {
      setError(err.message || 'Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDeleteReport = async (reportId) => {
    const next = reports.filter((r) => r.id !== reportId);
    setReports(next);
    await offlineStore.setReports(next);
    if (farmer?.id && isOnline && reportId) {
      api.deleteCropReport(farmer.id, reportId).catch(() => {});
    }
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How does AI Crop Doctor check leaf diseases?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Upload a clear daylight close-up photo of a crop leaf. KisanMitra AI screens visible spots, rust stripes, or blight symptoms and warns you whenever an image is blurry or uncertain.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does AI Crop Doctor work offline?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Cloud AI vision analysis requires an internet connection, but all previously saved crop health reports and preventive guides stay saved on your phone for offline viewing.',
        },
      },
    ],
  };

  return (
    <AdaptiveLayout
      title={t.cropDoctor.pageTitle}
      subtitle={t.cropDoctor.pageSub}
    >
      <SeoHead
        title="AI Crop Doctor — Crop Disease Detection AI for Bihar Farmers | KisanMitra AI"
        description="Analyze paddy, wheat, potato, and maize leaf photos with KisanMitra AI Crop Doctor. Get symptom insights, uncertainty warnings, preventive care, and offline-saved reports."
        canonicalPath="/ai-crop-doctor"
        keywords={[
          'AI crop doctor',
          'crop disease detection AI',
          'crop disease detection for Indian farmers',
          'rice blast detection Bihar',
        ]}
        jsonLd={[faqSchema]}
      />

      <div className="space-y-6">
        {!farmer && (
          <div className="mb-2">
            <h1 className="text-3xl font-extrabold text-[#123C2A]">
              {t.cropDoctor.publicHeading}
            </h1>
            <p className="text-base text-[#4A5550] mt-1">{t.cropDoctor.publicSub}</p>
          </div>
        )}

        <AiModeBanner
          mode={result?.mode || serverAiMode}
          label={result?.modeLabel || serverAiLabel}
        />

        {!isOnline && (
          <div className="rounded-2xl bg-[#FEF9E7] border border-[#F4C542] p-4 flex items-start gap-3 text-sm text-[#123C2A]">
            <WifiOff className="h-5 w-5 shrink-0 mt-0.5 text-[#B8870F]" />
            <div>
              <p className="font-bold">{t.cropDoctor.offlineTitle}</p>
              <p className="text-[#4A5550]">{t.cropDoctor.offlineDesc}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Upload & Sample Selection */}
          <form onSubmit={handleAnalyze} className="km-card p-5 sm:p-6 lg:col-span-5 space-y-5">
            <div>
              <label htmlFor="cd-crop" className="km-label">
                {t.cropDoctor.selectCrop}
              </label>
              <select
                id="cd-crop"
                className="km-input"
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
              >
                {['Paddy', 'Wheat', 'Maize', 'Potato', 'Onion', 'Lentil (Masoor)', 'Mustard'].map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <span className="km-label">{t.cropDoctor.uploadHeading}</span>
              <div className="grid grid-cols-2 gap-3">
                <label className="km-btn-outline cursor-pointer text-sm py-2.5">
                  <Upload className="h-4 w-4" /> {t.cropDoctor.uploadBtn}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                <label className="km-btn-secondary cursor-pointer text-sm py-2.5">
                  <Camera className="h-4 w-4" /> {t.cropDoctor.cameraBtn}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div>
              <span className="km-label">{t.cropDoctor.sampleHeading}</span>
              <div className="grid grid-cols-2 gap-2.5">
                {SAMPLE_LEAVES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className={`text-left rounded-xl p-2 border transition ${
                      sampleId === sample.id
                        ? 'border-[#123C2A] bg-[#EEF5F1] ring-2 ring-[#2E8B57]/30'
                        : 'border-[#123C2A]/15 bg-white hover:bg-[#F8F7F0]'
                    }`}
                  >
                    <img
                      src={sample.src}
                      alt={sample.label}
                      width="180"
                      height="135"
                      className="w-full h-20 object-cover rounded-lg mb-1.5"
                    />
                    <span className="block text-xs font-bold text-[#123C2A] leading-tight">
                      {sample.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {previewUrl && (
              <div className="rounded-xl overflow-hidden border border-[#123C2A]/15 bg-[#F8F7F0] p-2">
                <img
                  src={previewUrl}
                  alt={`Preview of ${imageLabel}`}
                  width="480"
                  height="360"
                  className="w-full h-48 object-contain rounded-lg"
                />
                <p className="text-xs text-[#4A5550] mt-1.5 px-1 truncate">
                  {t.cropDoctor.selectedLabel}: {imageLabel}
                </p>
              </div>
            )}

            <div>
              <label htmlFor="cd-notes" className="km-label">
                {t.cropDoctor.notesLabel}
              </label>
              <textarea
                id="cd-notes"
                rows={2}
                placeholder={t.cropDoctor.notesPlaceholder}
                className="km-input"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-800">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={analyzing || !isOnline}
              className="km-btn-primary w-full"
            >
              <Stethoscope className="h-5 w-5" />
              {analyzing ? t.cropDoctor.analyzingBtn : t.cropDoctor.analyzeBtn}
            </button>
          </form>

          {/* Diagnosis Result */}
          <div className="lg:col-span-7 space-y-6">
            {result ? (
              <section className="km-card p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2E8B57]">
                      {result.cropName} • {result.mode === 'gemini' ? 'Gemini Vision' : t.status.demoCompact}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#123C2A] mt-0.5">
                      {result.diseaseName}
                    </h2>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                        result.isUncertain
                          ? 'bg-harvest-100 text-forest-900 border border-harvest-400'
                          : 'bg-leaf-100 text-forest-800'
                      }`}
                    >
                      {result.isUncertain ? (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      {t.dashboard.confidence}: {Math.round(result.confidence * 100)}%
                    </span>
                  </div>
                </div>

                {/* Uncertainty / Safety Banner */}
                <div
                  className={`rounded-xl p-4 border flex items-start gap-3 text-sm ${
                    result.isUncertain
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : 'bg-[#FEF9E7] border-[#F4C542] text-[#123C2A]'
                  }`}
                >
                  <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
                  <p className="font-medium">{result.uncertaintyWarning}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#F8F7F0] p-4">
                    <h3 className="text-sm font-extrabold text-[#123C2A] mb-2">
                      {t.cropDoctor.symptomsTitle}
                    </h3>
                    <ul className="space-y-1.5 text-sm text-[#4A5550] list-disc pl-4">
                      {(result.symptoms || []).map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#EEF5F1] p-4">
                    <h3 className="text-sm font-extrabold text-[#123C2A] mb-2">
                      {t.cropDoctor.preventiveTitle}
                    </h3>
                    <ul className="space-y-1.5 text-sm text-[#1E2421] list-disc pl-4">
                      {(result.preventiveMeasures || []).map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="rounded-xl border border-[#123C2A]/15 p-4">
                  <h3 className="text-sm font-extrabold text-[#123C2A] mb-2">
                    {t.cropDoctor.nextStepsTitle}
                  </h3>
                  <ol className="space-y-1.5 text-sm text-[#1E2421] list-decimal pl-5">
                    {(result.nextSteps || []).map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                </div>

                <div className="flex flex-wrap gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => downloadReportTxt(result)}
                    className="km-btn-outline text-sm py-2.5"
                  >
                    <Download className="h-4 w-4" /> {t.cropDoctor.downloadBtn}
                  </button>
                </div>
              </section>
            ) : (
              <div className="km-card p-8 text-center space-y-2">
                <Stethoscope className="h-10 w-10 text-[#2E8B57] mx-auto" />
                <h2 className="text-lg font-extrabold text-[#123C2A]">
                  {t.cropDoctor.emptyTitle}
                </h2>
                <p className="text-sm text-[#4A5550] max-w-md mx-auto">
                  {t.cropDoctor.emptyDesc}
                </p>
              </div>
            )}

            {/* Saved Reports (Offline Accessible) */}
            <section className="km-card p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-extrabold text-[#123C2A]">
                    {t.cropDoctor.savedTitle}
                  </h2>
                  <p className="text-xs text-[#4A5550]">{t.cropDoctor.savedSub}</p>
                </div>
              </div>

              {reports.length === 0 ? (
                <p className="text-sm text-[#4A5550]">{t.cropDoctor.noReports}</p>
              ) : (
                <div className="space-y-3">
                  {reports.map((rep) => (
                    <div
                      key={rep.id || rep.createdAt}
                      className="rounded-xl border border-[#123C2A]/10 bg-[#F8F7F0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs text-[#4A5550]">
                          <span className="font-bold text-[#2E8B57]">{rep.cropName}</span>
                          <span>•</span>
                          <span>{new Date(rep.createdAt || Date.now()).toLocaleDateString()}</span>
                          <span>•</span>
                          <span>{Math.round((rep.confidence || 0) * 100)}%</span>
                        </div>
                        <p className="text-sm font-extrabold text-[#123C2A] mt-0.5">
                          {rep.diseaseName}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setResult(rep)}
                          className="rounded-lg bg-white border border-[#123C2A]/20 px-3 py-1.5 text-xs font-bold text-[#123C2A] hover:bg-[#EEF5F1]"
                        >
                          {t.cropDoctor.viewBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadReportTxt(rep)}
                          aria-label="Download report"
                          className="rounded-lg bg-white border border-[#123C2A]/20 p-1.5 text-[#123C2A] hover:bg-[#EEF5F1]"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        {rep.id && (
                          <button
                            type="button"
                            onClick={() => handleDeleteReport(rep.id)}
                            aria-label="Delete report"
                            className="rounded-lg bg-white border border-red-200 p-1.5 text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </AdaptiveLayout>
  );
}
