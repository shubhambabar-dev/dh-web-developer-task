import React, { useState, useEffect } from 'react';
import { ShieldCheck, ShieldAlert, FileCode, Check, Clipboard, Trash2, KeyRound, Clock } from 'lucide-react';

export default function JWTDecoder() {
  const [tokenInput, setTokenInput] = useState('');
  const [error, setError] = useState(null);
  
  const [headerData, setHeaderData] = useState('');
  const [payloadData, setPayloadData] = useState('');
  const [signatureText, setSignatureText] = useState('');
  
  // Expiry stats
  const [expiryStatus, setExpiryStatus] = useState(null);

  const sampleJWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6Ikpsb2ggRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE3ODIwOTYzMDAsImlzcyI6ImRldnRvb2xYIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

  const base64UrlDecode = (str) => {
    // Replace URL-safe base64 characters back to standard ones
    let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
    // Add necessary padding characters
    while (base64.length % 4) {
      base64 += '=';
    }
    
    // Decode base64
    const decoded = atob(base64);
    
    // Correct multi-byte UTF-8 decodes
    return decodeURIComponent(
      Array.prototype.map.call(decoded, (c) => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join('')
    );
  };

  const decodeJWT = (token) => {
    if (!token.trim()) {
      setHeaderData('');
      setPayloadData('');
      setSignatureText('');
      setExpiryStatus(null);
      setError(null);
      return;
    }

    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        throw new Error('JWT must contain exactly 3 dot-separated components (Header, Payload, and Signature).');
      }

      setError(null);

      // 1. Decode Header
      const headerDecoded = base64UrlDecode(parts[0]);
      const headerJson = JSON.parse(headerDecoded);
      setHeaderData(JSON.stringify(headerJson, null, 2));

      // 2. Decode Payload
      const payloadDecoded = base64UrlDecode(parts[1]);
      const payloadJson = JSON.parse(payloadDecoded);
      setPayloadData(JSON.stringify(payloadJson, null, 2));

      // 3. Signature text
      setSignatureText(parts[2]);

      // 4. Handle token expiration and dates
      if (payloadJson && typeof payloadJson.exp === 'number') {
        const expMs = payloadJson.exp * 1000;
        const expDate = new Date(expMs);
        const expired = expMs < Date.now();
        const absoluteTime = expDate.toLocaleString();
        
        let timeLabel = '';
        const diffSecs = Math.floor((expMs - Date.now()) / 1000);
        if (expired) {
          timeLabel = `Token expired on ${absoluteTime}`;
        } else {
          const days = Math.floor(diffSecs / 86400);
          const hours = Math.floor((diffSecs % 86400) / 3600);
          const minutes = Math.floor((diffSecs % 3600) / 60);
          
          if (days > 0) {
            timeLabel = `Expires in ${days} days, ${hours} hours`;
          } else if (hours > 0) {
            timeLabel = `Expires in ${hours} hours, ${minutes} minutes`;
          } else {
            timeLabel = `Expires in ${minutes} minutes`;
          }
        }

        setExpiryStatus({
          expired,
          timeLabel,
          expDate: absoluteTime
        });
      } else {
        setExpiryStatus(null);
      }

    } catch (err) {
      setError(err?.message || 'Failed to decode JWT token. Please check format structure.');
      setHeaderData('');
      setPayloadData('');
      setSignatureText('');
      setExpiryStatus(null);
    }
  };

  useEffect(() => {
    decodeJWT(tokenInput);
  }, [tokenInput]);

  return (
    <div className="space-y-6" id="jwt-decoder">
      {/* Title */}
      <div>
        <h2 className="text-xl font-display font-semibold text-slate-900 flex items-center gap-2">
          <FileCode className="h-5 w-5 text-blue-600" />
          JSON Web Token (JWT) Decoder
        </h2>
        <p className="text-sm text-slate-500">
          Paste a JSON Web Token to unpack and inspect its algorithms, token claims, issued timestamps, and verification signatures offline.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Token Input (Left / 5-col) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                Input encoded Token
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setTokenInput(sampleJWT)}
                  type="button"
                  className="text-[10px] text-blue-600 font-semibold hover:text-blue-850 cursor-pointer transition"
                >
                  Load Demo JWT
                </button>
                <button
                  onClick={() => setTokenInput('')}
                  type="button"
                  className="text-[10px] text-red-500 font-semibold hover:text-red-700 cursor-pointer transition"
                >
                  Clear
                </button>
              </div>
            </div>

            <textarea
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              placeholder="Paste JWT string here (e.g. eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...)"
              className="w-full h-[320px] bg-white text-slate-800 font-mono text-xs p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 break-all leading-relaxed"
            />

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex gap-2">
                <ShieldAlert className="h-4.5 w-4.5 text-red-600 shrink-0 mt-0.5" />
                <p className="text-[11px] text-red-700 font-mono">{error}</p>
              </div>
            )}
            
            {expiryStatus && (
              <div className={`p-4 rounded-xl border flex gap-3 shadow-xs ${
                expiryStatus.expired 
                  ? 'bg-red-50 border-red-200 text-red-800' 
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}>
                {expiryStatus.expired ? (
                  <Clock className="h-5 w-5 mt-0.5 shrink-0 text-red-600" />
                ) : (
                  <ShieldCheck className="h-5 w-5 mt-0.5 shrink-0 text-emerald-600" />
                )}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider">
                    {expiryStatus.expired ? 'Token Expired' : 'Token Active'}
                  </h4>
                  <p className="text-[11px] text-slate-650 font-mono mt-1 leading-normal">
                    {expiryStatus.timeLabel}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Decoder Output (Right / 7-col) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-105">
              Decoded Structure
            </h3>

            <div className="space-y-4">
              {/* Header section (ALGORITHM & TOKEN TYPE) */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Part 1: Header (Algorithm & Token Type)
                  </span>
                </div>
                <pre className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-red-600 max-h-44 overflow-auto whitespace-pre-wrap select-all">
                  {headerData || '// Unpack a token to inspect algorithm header'}
                </pre>
              </div>

              {/* Payload section (DATA & CLAIMS) */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Part 2: Payload (Encrypted Claims / Custom Metadata)
                  </span>
                </div>
                <pre className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-blue-600 max-h-64 overflow-auto whitespace-pre-wrap select-all">
                  {payloadData || '// Unpack a token to view payload values'}
                </pre>
              </div>

              {/* Signature section */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  Part 3: Signature Structure
                </span>
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-emerald-700 select-all break-all leading-normal max-h-24 overflow-auto">
                  {signatureText ? (
                    <>
                      HMACSHA256(
                      base64UrlDecode(header) + "." +
                      base64UrlEncode(payload),
                      <span className="text-slate-500 font-semibold font-sans italic">"your-256-bit-secret-or-public-key"</span>
                      ) <span className="text-slate-400 font-sans font-semibold">[{signatureText}]</span>
                    </>
                  ) : (
                    '// Token signature state data'
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}