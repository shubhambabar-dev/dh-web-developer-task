import React, { useState, useEffect } from 'react';
import { Play, Clipboard, Check, Trash2, HelpCircle, FileJson, AlertCircle, RefreshCw } from 'lucide-react';

export default function JsonFormatter() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState('2'); // '2', '4', 'tab', 'minify'
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  const [stats, setStats] = useState({ originalSize: 0, formattedSize: 0, linesCount: 0 });

  const sampleJSON = {
    appName: "Developer Toolbox",
    version: "1.0.0",
    active: true,
    features: [
      "JSON Formatter",
      "Base64 encoder/decoder",
      "UUID Generator v4",
      "Interactive Regex Tester",
      "Timestamp Converter (UTC & Local)",
      "Cryptographic Hash Generator",
      "JWT Decoder showing Claims",
      "Color Picker with Contrast compliance checker"
    ],
    author: {
      name: "DevToolbox Team",
      license: "Apache-2.0"
    },
    nestedData: {
      values: [42, 108, 999],
      status: "ready"
    }
  };

  const handleLoadSample = () => {
    setInput(JSON.stringify(sampleJSON, null, 2));
    setError(null);
  };

  const handleFormat = (rawInput, indentType) => {
    if (!rawInput.trim()) {
      setOutput('');
      setError(null);
      setStats({ originalSize: 0, formattedSize: 0, linesCount: 0 });
      return;
    }

    try {
      // Parse to ensure valid JSON
      const parsed = JSON.parse(rawInput);
      setError(null);

      let formatted = '';
      if (indentType === 'minify') {
        formatted = JSON.stringify(parsed);
      } else {
        const space = indentType === 'tab' ? '\t' : parseInt(indentType, 10);
        formatted = JSON.stringify(parsed, null, space);
      }

      setOutput(formatted);

      // Stats
      const oSize = new Blob([rawInput]).size;
      const fSize = new Blob([formatted]).size;
      const lines = formatted.split('\n').length;
      setStats({
        originalSize: oSize,
        formattedSize: fSize,
        linesCount: lines
      });
    } catch (err) {
      setError(err?.message || 'Invalid JSON syntax');
      setStats({ originalSize: rawInput.length, formattedSize: 0, linesCount: 0 });
    }
  };

  useEffect(() => {
    handleFormat(input, indent);
  }, [input, indent]);

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearAll = () => {
    setInput('');
    setOutput('');
    setError(null);
    setStats({ originalSize: 0, formattedSize: 0, linesCount: 0 });
  };

  // Helper to format bytes
  const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6" id="json-formatter">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-semibold text-slate-900 flex items-center gap-2">
            <FileJson className="h-5 w-5 text-blue-600" />
            JSON Formatter & Validator
          </h2>
          <p className="text-sm text-slate-500">
            Validate, format, and minify JSON with custom spacing rules.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleLoadSample}
            type="button"
            className="px-3 py-1.5 text-xs font-medium bg-white text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 shadow-xs transition duration-200 cursor-pointer"
          >
            Load Sample JSON
          </button>
          <button
            onClick={clearAll}
            type="button"
            className="px-3 py-1.5 text-xs font-medium bg-white text-red-600 border border-slate-200 rounded-lg hover:bg-red-50 hover:border-red-200 transition duration-200 flex items-center gap-1 cursor-pointer"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Input Column */}
        <div className="flex flex-col space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Input Raw JSON
            </label>
            <span className="text-xs text-slate-400 font-mono">
              Size: {formatBytes(stats.originalSize)}
            </span>
          </div>
          <div className="relative flex-1">
            <textarea
              id="json-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Paste or type raw JSON here... e.g. {"key": "value"}'
              className="w-full h-[400px] bg-white text-slate-800 font-mono text-sm p-4 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition duration-200 resize-none placeholder-slate-450 shadow-xs"
            />
          </div>
        </div>

        {/* Output Column */}
        <div className="flex flex-col space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Output
              </label>
              <div className="flex items-center bg-slate-100 border border-slate-200 rounded-lg p-0.5">
                {[
                  { label: '2 Spaces', value: '2' },
                  { label: '4 Spaces', value: '4' },
                  { label: 'Tab', value: 'tab' },
                  { label: 'Minify', value: 'minify' }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setIndent(option.value)}
                    type="button"
                    className={`px-2 py-1 text-[11px] rounded-md font-medium transition duration-150 cursor-pointer ${
                      indent === option.value
                        ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              {output && (
                <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                  Lines: {stats.linesCount} | Size: {formatBytes(stats.formattedSize)}
                </span>
              )}
              <button
                onClick={handleCopy}
                disabled={!output}
                type="button"
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition duration-150 ${
                  output
                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs border border-blue-700 active:scale-95 cursor-pointer'
                    : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-white" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Clipboard className="h-3.5 w-3.5" />
                    <span>Copy Output</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="relative flex-1">
            {error ? (
              <div className="absolute inset-0 bg-red-50/95 rounded-xl border border-red-200 p-4 transition duration-200 overflow-auto z-10">
                <div className="flex gap-2.5">
                  <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-800 text-sm">JSON Syntax Error</h4>
                    <p className="text-xs text-red-700 font-mono mt-1 whitespace-pre-wrap">{error}</p>
                    <p className="text-[11px] text-slate-550 mt-4 leading-relaxed">
                      💡 JSON property names must be enclosed in double quotes. Trailing commas on the last array item or dictionary key-value are invalid.
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            <textarea
              readOnly
              value={error ? '' : output}
              placeholder="Formatted output will appear here..."
              className={`w-full h-[400px] font-mono text-sm p-4 rounded-xl border transition duration-200 resize-none shadow-xs ${
                error
                  ? 'bg-slate-50 text-slate-400 border-slate-200 focus:outline-none opacity-40 select-none'
                  : 'bg-slate-50 text-slate-800 border-slate-200 focus:outline-none placeholder-slate-400'
              }`}
            />
          </div>
        </div>
      </div>
    </div>
  );
}