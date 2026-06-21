import React, { useState, useEffect } from 'react';
import { KeyRound, ShieldAlert, Sparkles, Clipboard, Check, Trash2, Key, HelpCircle } from 'lucide-react';
import CryptoJS from 'crypto-js';

export default function HashGenerator() {
  const [input, setInput] = useState('');
  const [casing, setCasing] = useState('lower');
  
  // HMAC mode options
  const [isHmac, setIsHmac] = useState(false);
  const [hmacKey, setHmacKey] = useState('');

  // Results state
  const [hashes, setHashes] = useState({
    md5: '',
    sha1: '',
    sha256: '',
    sha512: '',
  });

  const [copiedKey, setCopiedKey] = useState(null);

  const calculateHashes = (val, hmacEnabled, salt) => {
    if (!val) {
      setHashes({ md5: '', sha1: '', sha256: '', sha512: '' });
      return;
    }

    try {
      let md5Raw, sha1Raw, sha256Raw, sha512Raw;

      if (hmacEnabled && salt) {
        md5Raw = CryptoJS.HmacMD5(val, salt).toString();
        sha1Raw = CryptoJS.HmacSHA1(val, salt).toString();
        sha256Raw = CryptoJS.HmacSHA256(val, salt).toString();
        sha512Raw = CryptoJS.HmacSHA512(val, salt).toString();
      } else {
        md5Raw = CryptoJS.MD5(val).toString();
        sha1Raw = CryptoJS.SHA1(val).toString();
        sha256Raw = CryptoJS.SHA256(val).toString();
        sha512Raw = CryptoJS.SHA512(val).toString();
      }

      setHashes({
        md5: casing === 'upper' ? md5Raw.toUpperCase() : md5Raw.toLowerCase(),
        sha1: casing === 'upper' ? sha1Raw.toUpperCase() : sha1Raw.toLowerCase(),
        sha256: casing === 'upper' ? sha256Raw.toUpperCase() : sha256Raw.toLowerCase(),
        sha512: casing === 'upper' ? sha512Raw.toUpperCase() : sha512Raw.toLowerCase(),
      });
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    calculateHashes(input, isHmac, hmacKey);
  }, [input, casing, isHmac, hmacKey]);

  const handleCopySingle = (hashText, keyName) => {
    if (!hashText) return;
    navigator.clipboard.writeText(hashText);
    setCopiedKey(keyName);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  const handleClear = () => {
    setInput('');
    setHmacKey('');
    setHashes({ md5: '', sha1: '', sha256: '', sha512: '' });
  };

  return (
    <div className="space-y-6" id="hash-generator">
      {/* Title */}
      <div>
        <h2 className="text-xl font-display font-semibold text-slate-900 flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-blue-600" />
          Cryptographic Hash Generator
        </h2>
        <p className="text-sm text-slate-500">
          Instantly compute MD5, SHA-1, SHA-256, and SHA-512 hashes. Support regular mode or secure key-based HMAC digests.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
        {/* Input panel (Left) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 h-fit shadow-xs">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-xs font-semibold text-slate-705 uppercase tracking-wider">
              Input Settings
            </h3>
            <button
              onClick={handleClear}
              type="button"
              className="text-xs text-red-600 hover:text-red-700 transition font-semibold cursor-pointer"
            >
              Clear All
            </button>
          </div>

          {/* Casing choice */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Hash Letter Casing
            </label>
            <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => setCasing('lower')}
                type="button"
                className={`py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  casing === 'lower' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-550 hover:text-slate-800'
                }`}
              >
                lowercase
              </button>
              <button
                onClick={() => setCasing('upper')}
                type="button"
                className={`py-1 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  casing === 'upper' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-550 hover:text-slate-800'
                }`}
              >
                UPPERCASE
              </button>
            </div>
          </div>

          {/* HMAC Toggle */}
          <div className="pt-2">
            <label className="relative flex items-center gap-3 cursor-pointer select-none group">
              <input
                type="checkbox"
                checked={isHmac}
                onChange={(e) => setIsHmac(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:rounded-full after:h-3 w-3 after:w-3 after:transition-all peer-checked:bg-blue-600 peer-checked:after:bg-white" />
              <div className="text-xs font-semibold text-slate-700 group-hover:text-slate-900 transition duration-150">
                Enable HMAC Mode <span className="text-[10px] text-blue-600 font-normal block">(Hash-based Message Auth Code)</span>
              </div>
            </label>
          </div>

          {isHmac && (
            <div className="space-y-1.5 pt-1 animate-slide-down">
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block flex items-center gap-1">
                <Key className="h-3 w-3 text-blue-600" />
                HMAC Secret Key / Salt
              </label>
              <input
                type="text"
                value={hmacKey}
                onChange={(e) => setHmacKey(e.target.value)}
                placeholder="Secure HMAC key string..."
                className="w-full bg-white text-slate-800 font-mono text-sm py-2 px-3 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {/* Main text area */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Source Payload String
            </label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type or paste the contents to calculate hashes..."
              className="w-full h-44 bg-white text-slate-850 font-mono text-sm p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-105"
            />
          </div>
        </div>

        {/* Output list (Widgets of hashes) (Right Column) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
            Computed Digests
          </h3>

          <div className="space-y-5">
            {/* MD5 */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-mono font-bold text-slate-700">MD5</span>
                <span className="text-[10px] text-slate-400 font-mono select-none">128 bits | 32 hex chars</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <input
                  type="text"
                  readOnly
                  placeholder="Computed MD5 digest..."
                  value={hashes.md5}
                  className="w-full bg-transparent font-mono text-xs text-blue-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleCopySingle(hashes.md5, 'md5')}
                  disabled={!hashes.md5}
                  className="p-1 px-1.5 text-slate-400 hover:text-slate-800 hover:bg-white border border-transparent hover:border-slate-205 rounded cursor-pointer transition disabled:opacity-30"
                >
                  {copiedKey === 'md5' ? <Check className="h-4 w-4 text-blue-600" /> : <Clipboard className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* SHA-1 */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-mono font-bold text-slate-700">SHA-1</span>
                <span className="text-[10px] text-slate-400 font-mono select-none">160 bits | 40 hex chars</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <input
                  type="text"
                  readOnly
                  placeholder="Computed SHA-1 digest..."
                  value={hashes.sha1}
                  className="w-full bg-transparent font-mono text-xs text-blue-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleCopySingle(hashes.sha1, 'sha1')}
                  disabled={!hashes.sha1}
                  className="p-1 px-1.5 text-slate-400 hover:text-slate-800 hover:bg-white border border-transparent hover:border-slate-205 rounded cursor-pointer transition disabled:opacity-30"
                >
                  {copiedKey === 'sha1' ? <Check className="h-4 w-4 text-blue-600" /> : <Clipboard className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* SHA-256 */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-mono font-bold text-slate-700">SHA-256</span>
                <span className="text-[10px] text-slate-400 font-mono select-none">256 bits | 64 hex chars</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <input
                  type="text"
                  readOnly
                  placeholder="Computed SHA-256 digest..."
                  value={hashes.sha256}
                  className="w-full bg-transparent font-mono text-xs text-blue-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleCopySingle(hashes.sha256, 'sha256')}
                  disabled={!hashes.sha256}
                  className="p-1 px-1.5 text-slate-400 hover:text-slate-800 hover:bg-white border border-transparent hover:border-slate-205 rounded cursor-pointer transition disabled:opacity-30"
                >
                  {copiedKey === 'sha256' ? <Check className="h-4 w-4 text-blue-600" /> : <Clipboard className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* SHA-512 */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-mono font-bold text-slate-700">SHA-512</span>
                <span className="text-[10px] text-slate-400 font-mono select-none">512 bits | 128 hex chars</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <input
                  type="text"
                  readOnly
                  placeholder="Computed SHA-512 digest..."
                  value={hashes.sha512}
                  className="w-full bg-transparent font-mono text-xs text-blue-700 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleCopySingle(hashes.sha512, 'sha512')}
                  disabled={!hashes.sha512}
                  className="p-1 px-1.5 text-slate-400 hover:text-slate-800 hover:bg-white border border-transparent hover:border-slate-205 rounded cursor-pointer transition disabled:opacity-30"
                >
                  {copiedKey === 'sha512' ? <Check className="h-4 w-4 text-blue-600" /> : <Clipboard className="h-4 w-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-805 flex gap-2 pt-4 shadow-xs">
            <ShieldAlert className="h-4.5 w-4.5 shrink-0 mt-0.5 text-amber-600" />
            <p className="leading-relaxed">
              ⚠️ <strong>Security Audit Notice:</strong> MD5 and SHA-1 are cryptographically broken and should never be used for sensitive security configurations (e.g., password hashing or signature generation). Use <strong>SHA-256</strong> or <strong>SHA-512</strong> instead.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}