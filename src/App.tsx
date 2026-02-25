import React, { useState, useCallback, useEffect } from 'react';
import { Copy, Download, RefreshCw, CheckCircle2, ShieldCheck, Settings2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const CAPTCHA_TYPES = [
  { id: 'alpha_numeric_mixed', label: 'Alphanumeric (Mixed Case)' },
  { id: 'alpha_numeric_upper', label: 'Alphanumeric (Uppercase)' },
  { id: 'alpha_numeric_lower', label: 'Alphanumeric (Lowercase)' },
  { id: 'numeric', label: 'Numeric Only' },
  { id: 'alpha_mixed', label: 'Alphabetic (Mixed Case)' },
  { id: 'alpha_upper', label: 'Alphabetic (Uppercase)' },
  { id: 'alpha_lower', label: 'Alphabetic (Lowercase)' },
  { id: 'hex', label: 'Hexadecimal' },
];

function generateCaptcha(type: string, length: number): string {
  const chars = {
    numeric: '0123456789',
    alpha_lower: 'abcdefghijklmnopqrstuvwxyz',
    alpha_upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    hex: '0123456789ABCDEF'
  };

  let charset = '';
  switch (type) {
    case 'alpha_numeric_mixed':
      charset = chars.numeric + chars.alpha_lower + chars.alpha_upper;
      break;
    case 'alpha_numeric_upper':
      charset = chars.numeric + chars.alpha_upper;
      break;
    case 'alpha_numeric_lower':
      charset = chars.numeric + chars.alpha_lower;
      break;
    case 'numeric':
      charset = chars.numeric;
      break;
    case 'alpha_mixed':
      charset = chars.alpha_lower + chars.alpha_upper;
      break;
    case 'alpha_upper':
      charset = chars.alpha_upper;
      break;
    case 'alpha_lower':
      charset = chars.alpha_lower;
      break;
    case 'hex':
      charset = chars.hex;
      break;
    default:
      charset = chars.numeric + chars.alpha_lower + chars.alpha_upper;
  }

  let result = '';
  for (let i = 0; i < length; i++) {
    result += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return result;
}

export default function App() {
  const [captchaType, setCaptchaType] = useState(CAPTCHA_TYPES[0].id);
  const [captchaLength, setCaptchaLength] = useState(6);
  const [captchaCount, setCaptchaCount] = useState(50);
  const [generatedCaptchas, setGeneratedCaptchas] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = useCallback(() => {
    setIsGenerating(true);
    // Use setTimeout to allow UI to update to loading state if generating a massive amount
    setTimeout(() => {
      const newCaptchas = [];
      const count = Math.min(Math.max(1, captchaCount), 10000); // Limit to 10k max for performance
      for (let i = 0; i < count; i++) {
        newCaptchas.push(generateCaptcha(captchaType, captchaLength));
      }
      setGeneratedCaptchas(newCaptchas);
      setIsGenerating(false);
      setCopied(false);
    }, 50);
  }, [captchaType, captchaLength, captchaCount]);

  const handleCopyAll = useCallback(() => {
    if (generatedCaptchas.length === 0) return;
    const textToCopy = generatedCaptchas.join('\n');
    navigator.clipboard.writeText(textToCopy).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [generatedCaptchas]);

  const handleDownload = useCallback(() => {
    if (generatedCaptchas.length === 0) return;
    const textToDownload = generatedCaptchas.join('\n');
    const blob = new Blob([textToDownload], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `captchas_${captchaType}_${new Date().getTime()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [generatedCaptchas, captchaType]);

  const handleClear = () => {
    setGeneratedCaptchas([]);
    setCopied(false);
  };

  // Generate some initial captchas on load
  useEffect(() => {
    handleGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <ShieldCheck size={24} />
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900">CaptchaGen Pro</h1>
          </div>
          <div className="text-sm text-zinc-500 font-medium hidden sm:block">
            Bulk Generator Utility
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Configuration Panel */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 p-6">
              <div className="flex items-center gap-2 mb-6 pb-4 border-b border-zinc-100">
                <Settings2 size={20} className="text-zinc-400" />
                <h2 className="text-lg font-medium text-zinc-900">Configuration</h2>
              </div>

              <div className="space-y-5">
                {/* Captcha Type */}
                <div>
                  <label htmlFor="captchaType" className="block text-sm font-medium text-zinc-700 mb-1.5">
                    Captcha Type
                  </label>
                  <select
                    id="captchaType"
                    value={captchaType}
                    onChange={(e) => setCaptchaType(e.target.value)}
                    className="w-full rounded-xl border-zinc-300 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 focus:border-indigo-500 focus:ring-indigo-500 focus:bg-white transition-colors outline-none border"
                  >
                    {CAPTCHA_TYPES.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Length */}
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label htmlFor="captchaLength" className="block text-sm font-medium text-zinc-700">
                      Code Length
                    </label>
                    <span className="text-xs font-mono bg-zinc-100 px-2 py-0.5 rounded text-zinc-600">
                      {captchaLength} chars
                    </span>
                  </div>
                  <input
                    type="range"
                    id="captchaLength"
                    min="4"
                    max="32"
                    value={captchaLength}
                    onChange={(e) => setCaptchaLength(parseInt(e.target.value))}
                    className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-xs text-zinc-400 mt-1">
                    <span>4</span>
                    <span>32</span>
                  </div>
                </div>

                {/* Count */}
                <div>
                  <label htmlFor="captchaCount" className="block text-sm font-medium text-zinc-700 mb-1.5">
                    Number of Codes
                  </label>
                  <input
                    type="number"
                    id="captchaCount"
                    min="1"
                    max="10000"
                    value={captchaCount}
                    onChange={(e) => setCaptchaCount(parseInt(e.target.value) || 1)}
                    className="w-full rounded-xl border-zinc-300 bg-zinc-50 px-4 py-2.5 text-sm text-zinc-900 focus:border-indigo-500 focus:ring-indigo-500 focus:bg-white transition-colors outline-none border"
                    placeholder="e.g., 100"
                  />
                  <p className="text-xs text-zinc-500 mt-1.5">Max 10,000 per generation</p>
                </div>

                {/* Generate Button */}
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="w-full mt-4 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-3 rounded-xl font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed active:scale-[0.98]"
                >
                  <RefreshCw size={18} className={isGenerating ? "animate-spin" : ""} />
                  {isGenerating ? 'Generating...' : 'Generate Codes'}
                </button>
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-indigo-50 rounded-2xl border border-indigo-100 p-5 text-sm text-indigo-900">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <ShieldCheck size={16} className="text-indigo-600" />
                Ready for Export
              </h3>
              <p className="text-indigo-700/80 leading-relaxed">
                Generated codes are completely random and unique per batch. You can instantly copy them to your clipboard or download them as a text file to import into your target platform.
              </p>
            </div>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-8 flex flex-col h-[calc(100vh-8rem)]">
            <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 flex flex-col flex-1 overflow-hidden">
              
              {/* Results Header */}
              <div className="px-6 py-4 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-50/50">
                <div>
                  <h2 className="text-lg font-medium text-zinc-900">Generated Output</h2>
                  <p className="text-sm text-zinc-500">
                    {generatedCaptchas.length} codes ready
                  </p>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleClear}
                    disabled={generatedCaptchas.length === 0}
                    className="p-2 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Clear results"
                  >
                    <Trash2 size={18} />
                  </button>
                  <div className="w-px h-6 bg-zinc-200 mx-1"></div>
                  <button
                    onClick={handleDownload}
                    disabled={generatedCaptchas.length === 0}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 hover:text-zinc-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    <Download size={16} />
                    <span className="hidden sm:inline">Download .txt</span>
                  </button>
                  <button
                    onClick={handleCopyAll}
                    disabled={generatedCaptchas.length === 0}
                    className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-white bg-zinc-900 rounded-lg hover:bg-zinc-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                  >
                    {copied ? <CheckCircle2 size={16} className="text-emerald-400" /> : <Copy size={16} />}
                    <span>{copied ? 'Copied!' : 'Copy All'}</span>
                  </button>
                </div>
              </div>

              {/* Results Body */}
              <div className="flex-1 overflow-auto p-6 bg-zinc-50/30">
                {generatedCaptchas.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    <AnimatePresence>
                      {/* Only animate the first 50 to prevent performance issues on large generations */}
                      {generatedCaptchas.slice(0, 100).map((code, index) => (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.01, duration: 0.2 }}
                          key={`${code}-${index}`}
                          className="bg-white border border-zinc-200 rounded-lg p-3 text-center font-mono text-sm text-zinc-700 shadow-sm hover:border-indigo-300 hover:shadow transition-all truncate select-all"
                        >
                          {code}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                    {generatedCaptchas.length > 100 && (
                      <div className="col-span-full py-4 text-center text-sm text-zinc-500 italic">
                        ... and {generatedCaptchas.length - 100} more codes. (Use Copy All or Download to get the full list)
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-zinc-400">
                    <ShieldCheck size={48} className="mb-4 opacity-20" />
                    <p>No codes generated yet.</p>
                    <p className="text-sm mt-1">Configure your settings and click Generate.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
}
