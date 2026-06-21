import React, { useState, useEffect } from 'react';
import { Sparkles, Clipboard, Check, Shuffle, Settings, AlignJustify, ListOrdered } from 'lucide-react';

export default function UUIDGenerator() {
  const [quantity, setQuantity] = useState(5);
  const [hyphens, setHyphens] = useState(true);
  const [uppercase, setUppercase] = useState(false);
  const [uuids, setUuids] = useState([]);
  const [copiedAll, setCopiedAll] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const generateUUIDs = () => {
    const list = [];
    const limit = Math.max(1, Math.min(100, quantity));
    
    for (let i = 0; i < limit; i++) {
      let id = '';
      if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.randomUUID === 'function') {
        id = window.crypto.randomUUID();
      } else {
        // Fallback generator
        id = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
          const r = (Math.random() * 16) | 0;
          const v = c === 'x' ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        });
      }

      if (!hyphens) {
        id = id.replace(/-/g, '');
      }

      if (uppercase) {
        id = id.toUpperCase();
      } else {
        id = id.toLowerCase();
      }

      list.push(id);
    }
    setUuids(list);
  };

  // Generate on load
  useEffect(() => {
    generateUUIDs();
  }, []);

  const handleCopyAll = () => {
    if (uuids.length === 0) return;
    const textToCopy = uuids.join('\n');
    navigator.clipboard.writeText(textToCopy);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleCopySingle = (uuidText, index) => {
    navigator.clipboard.writeText(uuidText);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  return (
    <div className="space-y-6" id="uuid-generator">
      {/* Tool Intro */}
      <div>
        <h2 className="text-xl font-display font-semibold text-slate-900 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-blue-600 animate-pulse" />
          UUID v4 Generator
        </h2>
        <p className="text-sm text-slate-500">
          Generate secure, standard Universally Unique Identifiers (UUID Version 4).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Panel */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5 h-fit shadow-xs">
          <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <Settings className="h-4 w-4 text-blue-600" />
            Generator Options
          </h3>

          <div className="space-y-4">
            {/* Quantity */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                Quantity (1 - 100)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value, 10))}
                  className="w-full accent-blue-600 h-1.5 bg-slate-100 rounded-lg cursor-pointer"
                />
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={quantity}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) {
                      setQuantity(Math.max(1, Math.min(100, val)));
                    }
                  }}
                  className="w-14 bg-slate-50 text-center font-mono font-semibold text-blue-600 text-xs py-1 rounded border border-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Checkboxes */}
            <div className="space-y-3 pt-2">
              <label className="relative flex items-center gap-2.5 cursor-pointer select-none group">
                <input
                  type="checkbox"
                  checked={hyphens}
                  onChange={(e) => setHyphens(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-3 w-3 after:w-3 after:transition-all peer-checked:bg-blue-600 peer-checked:after:bg-white" />
                <span className="text-xs font-medium text-slate-700 group-hover:text-slate-900 transition duration-150">Include Hyphens</span>
              </label>

              <label className="relative flex items-center gap-2.5 cursor-pointer select-none group">
                <input
                  type="checkbox"
                  checked={uppercase}
                  onChange={(e) => setUppercase(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-3 w-3 after:w-3 after:transition-all peer-checked:bg-blue-600 peer-checked:after:bg-white" />
                <span className="text-xs font-medium text-slate-700 group-hover:text-slate-900 transition duration-150">Uppercase Format</span>
              </label>
            </div>
          </div>

          <button
            onClick={generateUUIDs}
            type="button"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm py-2.5 px-4 rounded-xl shadow-xs active:scale-[0.98] transition duration-150 flex items-center justify-center gap-2 cursor-pointer border border-blue-700"
          >
            <Shuffle className="h-4 w-4" />
            Generate New UUIDs
          </button>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col h-[400px]">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Generated UUID List
              </span>
              <span className="px-2 py-0.5 bg-blue-50 text-[10px] font-mono text-blue-600 font-semibold rounded-full border border-blue-100">
                Count: {uuids.length}
              </span>
            </div>

            <button
              onClick={handleCopyAll}
              disabled={uuids.length === 0}
              type="button"
              className={`p-1.5 px-3 rounded-lg text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${
                uuids.length > 0
                  ? 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-xs'
                  : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
              }`}
            >
              {copiedAll ? (
                <>
                  <Check className="h-3.5 w-3.5 text-blue-600" />
                  <span>All Copied!</span>
                </>
              ) : (
                <>
                  <Clipboard className="h-3.5 w-3.5" />
                  <span>Copy Bulk List</span>
                </>
              )}
            </button>
          </div>

          {/* List Box scroll */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {uuids.map((uuid, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 p-2.5 px-3 bg-slate-50 hover:bg-slate-100/50 border border-slate-150 rounded-xl group transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-slate-400 text-right w-4 font-mono select-none">
                    {idx + 1}
                  </span>
                  <span className="text-slate-800 font-mono text-xs sm:text-sm select-all tracking-wide break-all">
                    {uuid}
                  </span>
                </div>

                <button
                  onClick={() => handleCopySingle(uuid, idx)}
                  type="button"
                  className="p-1 px-2 border border-transparent group-hover:border-slate-200 hover:bg-white text-slate-400 hover:text-slate-850 rounded-md text-xs transition duration-150 flex items-center cursor-pointer shadow-xs"
                >
                  {copiedIndex === idx ? (
                    <Check className="h-3.5 w-3.5 text-blue-600" />
                  ) : (
                    <Clipboard className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            ))}

            {uuids.length === 0 && (
              <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                No UUIDs generated. Click 'Generate' above.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}