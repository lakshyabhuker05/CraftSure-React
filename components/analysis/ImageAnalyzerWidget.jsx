'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  ScanSearch,
  Sparkles,
  Trash2,
} from 'lucide-react';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_BYTES = 8 * 1024 * 1024;

const SAMPLE_TESTS = [
  { label: 'Banarasi Saree', src: '/images/crafts/banarasi-saree.jpg', category: 'Handloom & Textiles' },
  { label: 'Blue Pottery', src: '/images/crafts/blue-pottery.jpg', category: 'Pottery & Ceramics' },
  { label: 'Madhubani Art', src: '/images/crafts/madhubani-painting.jpg', category: 'Folk Painting' },
  { label: 'Channapatna Toys', src: '/images/crafts/channapatna-toys.jpg', category: 'Woodcraft & Toys' },
];

export default function ImageAnalyzerWidget() {
  const router = useRouter();
  const inputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [dragging, setDragging] = useState(false);
  const [categoryHint, setCategoryHint] = useState('');
  const [stateHint, setStateHint] = useState('');
  const [notesHint, setNotesHint] = useState('');
  const [error, setError] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [stageText, setStageText] = useState('');

  const handleSelectFile = (candidate) => {
    setError('');
    if (!candidate) return;
    if (!ALLOWED_TYPES.includes(candidate.type)) {
      setError('Unsupported file format. Please upload JPG, JPEG, PNG, or WebP.');
      return;
    }
    if (candidate.size > MAX_BYTES) {
      setError('Image exceeds 8 MB size limit. Please choose a smaller photograph.');
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(candidate);
    setPreviewUrl(URL.createObjectURL(candidate));
  };

  const handleRemove = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl('');
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleUseSample = async (sample) => {
    try {
      setError('');
      const res = await fetch(sample.src);
      const blob = await res.blob();
      const sampleFile = new File(
        [blob],
        `${sample.label.toLowerCase().replace(/\s+/g, '-')}.jpg`,
        { type: 'image/jpeg' }
      );
      handleSelectFile(sampleFile);
      setCategoryHint(sample.category);
    } catch {
      setError('Could not load sample image.');
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select or drop a handicraft photograph before analyzing.');
      return;
    }

    setError('');
    setAnalyzing(true);
    const stages = [
      'Validating image signature and color channels...',
      'Extracting hue histograms, edge density, and motif structure...',
      'Comparing visual signature against verified ODOP craft records...',
      'Compiling GI reference context and explainable report...',
    ];

    let stageIdx = 0;
    setStageText(stages[0]);
    const timer = setInterval(() => {
      stageIdx = Math.min(stages.length - 1, stageIdx + 1);
      setStageText(stages[stageIdx]);
    }, 550);

    try {
      const formData = new FormData();
      formData.append('image', file);
      if (categoryHint) formData.append('categoryHint', categoryHint);
      if (stateHint) formData.append('stateHint', stateHint);
      if (notesHint) formData.append('notesHint', notesHint);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      clearInterval(timer);

      if (!res.ok) {
        setError(data.error || 'Analysis failed. Please try again.');
        setAnalyzing(false);
        return;
      }

      router.push(`/analyze/${data.analysis.id}`);
    } catch {
      clearInterval(timer);
      setError('Network error while analyzing image.');
      setAnalyzing(false);
    }
  };

  return (
    <form onSubmit={handleAnalyze} className="space-y-6">
      {/* Dropzone / Preview */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const dropped = e.dataTransfer.files?.[0];
          handleSelectFile(dropped);
        }}
        className={`relative rounded-2xl border-2 border-dashed p-6 transition-all ${
          dragging
            ? 'border-gold-400 bg-gold-400/10'
            : previewUrl
            ? 'border-ivory-300 bg-white'
            : 'border-ivory-300 bg-ivory-100/70 hover:border-gold-400 hover:bg-ivory-100'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => handleSelectFile(e.target.files?.[0])}
        />

        {!previewUrl ? (
          <div className="flex flex-col items-center py-8 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900 text-gold-400 shadow-md">
              <ImagePlus className="h-8 w-8" />
            </div>
            <h3 className="font-serif text-xl font-bold text-navy-900">
              Drop a Handicraft Photograph Here
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-navy-700/80">
              Supports JPG, JPEG, PNG, and WebP up to 8 MB. Well-lit, close-up craft
              photographs produce clearer motif and texture indicators.
            </p>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-ivory-50 transition hover:bg-navy-800"
            >
              Browse Image File
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 items-center">
            <div className="relative overflow-hidden rounded-xl border border-ivory-300 bg-navy-950/5">
              <img
                src={previewUrl}
                alt="Handicraft upload preview"
                className="h-64 w-full object-contain bg-ivory-100"
              />
            </div>
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-600">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Image Validated & Ready
              </div>
              <p className="truncate text-sm font-semibold text-navy-900">{file?.name}</p>
              <p className="text-xs text-navy-700/70">
                Size: {((file?.size || 0) / 1024).toFixed(1)} KB • Format: {file?.type}
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-300 bg-ivory-50 px-3.5 py-2 text-xs font-semibold text-navy-800 hover:bg-ivory-200"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Replace Image
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-terracotta-400/40 bg-terracotta-500/10 px-3.5 py-2 text-xs font-semibold text-terracotta-600 hover:bg-terracotta-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Quick Demo Sample Buttons */}
      <div className="rounded-xl border border-ivory-300 bg-white p-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-navy-700/80 flex items-center gap-1.5">
          <Sparkles className="h-3.5 w-3.5 text-gold-500" />
          Quick Demonstration Samples (Optional)
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {SAMPLE_TESTS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => handleUseSample(sample)}
              className="rounded-lg border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-xs font-medium text-navy-800 transition hover:border-gold-400 hover:bg-gold-400/10"
            >
              Load {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Optional Metadata Context */}
      <div className="grid gap-4 rounded-2xl border border-ivory-300 bg-white p-5 sm:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            Optional Craft Category Hint
          </label>
          <select
            value={categoryHint}
            onChange={(e) => setCategoryHint(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
          >
            <option value="">Auto-detect from image</option>
            <option value="Handloom & Textiles">Handloom & Textiles</option>
            <option value="Woodcraft & Toys">Woodcraft & Toys</option>
            <option value="Folk Painting">Folk Painting</option>
            <option value="Pottery & Ceramics">Pottery & Ceramics</option>
            <option value="Metal Craft">Metal Craft</option>
            <option value="Leather Craft">Leather Craft</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            Suspected Origin State (Optional)
          </label>
          <input
            type="text"
            value={stateHint}
            onChange={(e) => setStateHint(e.target.value)}
            placeholder="e.g., Uttar Pradesh, Rajasthan"
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-800 mb-1.5">
            Seller / Material Notes (Optional)
          </label>
          <input
            type="text"
            value={notesHint}
            onChange={(e) => setNotesHint(e.target.value)}
            placeholder="e.g., zari brocade, quartz glaze"
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3 py-2 text-sm text-navy-900 focus:border-gold-500 focus:outline-none"
          />
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-terracotta-500/40 bg-terracotta-500/10 p-4 text-sm text-terracotta-600">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {analyzing && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-gold-400/50 bg-navy-900 p-4 text-ivory-100"
        >
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-gold-400" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-gold-300">
                CraftSure Visual Feature Engine Running
              </p>
              <p className="text-xs text-ivory-300">{stageText}</p>
            </div>
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-navy-800">
            <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-gold-400 to-teal-400" />
          </div>
        </motion.div>
      )}

      <button
        type="submit"
        disabled={analyzing}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-navy-900 to-navy-800 px-6 py-3.5 text-sm font-semibold text-gold-300 shadow-premium transition hover:brightness-110 disabled:opacity-60"
      >
        {analyzing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing Craft Visual Features...
          </>
        ) : (
          <>
            <ScanSearch className="h-5 w-5 text-gold-400" />
            Run AI Visual Similarity Analysis
          </>
        )}
      </button>
    </form>
  );
}
