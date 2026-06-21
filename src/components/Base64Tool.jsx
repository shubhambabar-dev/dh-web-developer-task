import React, { useState, useRef } from 'react';
import { ToggleLeft, ToggleRight, ArrowLeftRight, Clipboard, Check, Trash2, Binary, FileUp, Download } from 'lucide-react';

export default function Base64Tool() {
  const [mode, setMode] = useState('encode');
  const [textInput, setTextInput] = useState('');
  const [textOutput, setTextOutput] = useState('');
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);
  
  // File to Base64 States
  const [fileDetails, setFileDetails] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef(null);

  // Safe UTF-8 Base64 helper
  const encodeUtf8Base64 = (str) => {
    try {
      return btoa(
        encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match, p1) => {
          return String.fromCharCode(parseInt(p1, 16));
        })
      );
    } catch (e) {
      return btoa(str);
    }
  };

  const decodeUtf8Base64 = (str) => {
    try {
      const decodedInRawStr = atob(str);
      return decodeURIComponent(
        Array.prototype.map.call(decodedInRawStr, (c) => {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join('')
      );
    } catch (e) {
      return atob(str);
    }
  };

  const handleProcess = (inputVal, currentMode) => {
    setTextInput(inputVal);
    setError(null);

    if (!inputVal.trim()) {
      setTextOutput('');
      return;
    }

    try {
      if (currentMode === 'encode') {
        const encoded = encodeUtf8Base64(inputVal);
        setTextOutput(encoded);
      } else {
        // Clean input of whitespaces/newlines for robust decode
        const cleanInput = inputVal.replace(/\s/g, '');
        const decoded = decodeUtf8Base64(cleanInput);
        setTextOutput(decoded);
      }
    } catch (err) {
      setError('Failed to base64-decode the input. Please ensure it is a valid Base64 string.');
      setTextOutput('');
    }
  };

  const handleModeSwitch = () => {
    const nextMode = mode === 'encode' ? 'decode' : 'encode';
    setMode(nextMode);
    
    // Swap input and output for fluid UX
    if (!error && textOutput) {
      const tempOutput = textOutput;
      setTextInput(tempOutput);
      handleProcess(tempOutput, nextMode);
    } else {
      setTextInput('');
      setTextOutput('');
      setError(null);
    }
  };

  const clearTextSection = () => {
    setTextInput('');
    setTextOutput('');
    setError(null);
  };

  const handleCopy = () => {
    if (!textOutput) return;
    navigator.clipboard.writeText(textOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // File Upload Logic
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      setFileDetails({
        name: file.name,
        size: file.size,
        type: file.type || 'application/octet-stream',
        base64: result
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleCopyFileBase64 = () => {
    if (!fileDetails?.base64) return;
    navigator.clipboard.writeText(fileDetails.base64);
    alert('File base64 string copied to clipboard!');
  };

  const handleDownloadDecodedFile = () => {
    if (mode === 'decode' && textOutput) {
      try {
        const blob = new Blob([textOutput], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'decoded-text.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch (e) {
        alert('Could not download file: ' + e?.message);
      }
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-8" id="base64-tool">
      {/* Title */}
      <div>
        <h2 className="text-xl font-display font-semibold text-slate-900 flex items-center gap-2">
          <Binary className="h-5 w-5 text-blue-600" />
          Base64 Encoder / Decoder
        </h2>
        <p className="text-sm text-slate-500">
          Encode standard strings & files to Base64 values, or decode them back into UTF-8.
        </p>
      </div>

      {/* Main text converter */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className={`text-sm font-semibold transition-colors duration-200 ${mode === 'encode' ? 'text-blue-600' : 'text-slate-400'}`}>
              Encode Text
            </span>
            <button
              onClick={handleModeSwitch}
              type="button"
              className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none bg-blue-600"
              aria-label="Toggle Converter Mode"
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs ring-0 transition duration-200 ease-in-out ${
                  mode === 'decode' ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
            <span className={`text-sm font-semibold transition-colors duration-200 ${mode === 'decode' ? 'text-blue-600' : 'text-slate-400'}`}>
              Decode Base64
            </span>
          </div>

          <button
            onClick={clearTextSection}
            type="button"
            className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 font-medium transition flex items-center gap-1 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 shadow-xs cursor-pointer animate-none"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Input & Output
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Input Panel */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {mode === 'encode' ? 'UTF-8 Text Input' : 'Raw Base64 Input'}
            </label>
            <textarea
              value={textInput}
              onChange={(e) => handleProcess(e.target.value, mode)}
              placeholder={mode === 'encode' ? 'Enter normal plain text here... E.g. Hello ⚡' : 'Enter Base64 text to decode... E.g. SGVsbG8g4pqh'}
              className="w-full h-[220px] bg-white text-slate-800 font-mono text-sm p-4 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition duration-200 resize-none placeholder-slate-400 shadow-xs"
            />
          </div>

          {/* Output Panel */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Result {mode === 'encode' ? 'Base64 Output' : 'Plain Text Output'}
              </label>

              <div className="flex gap-2">
                {mode === 'decode' && textOutput && (
                  <button
                    onClick={handleDownloadDecodedFile}
                    type="button"
                    title="Download decoded output as file"
                    className="p-1 px-2.5 bg-white text-slate-700 hover:bg-slate-50 rounded-md text-xs border border-slate-200 transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Download className="h-3 w-3" />
                    <span>Download</span>
                  </button>
                )}
                <button
                  onClick={handleCopy}
                  disabled={!textOutput}
                  type="button"
                  className={`p-1 px-2.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition ${
                    textOutput
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs border border-blue-750 cursor-pointer'
                      : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-white" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Clipboard className="h-3 w-3" />
                      <span>Copy Result</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="relative">
              {error ? (
                <div className="absolute inset-0 bg-red-50 rounded-xl border border-red-200 p-4 transition overflow-auto z-10">
                  <p className="text-xs text-red-700 font-mono">{error}</p>
                </div>
              ) : null}

              <textarea
                readOnly
                value={error ? '' : textOutput}
                placeholder="Conversion results appear here dynamically..."
                className={`w-full h-[220px] font-mono text-sm p-4 rounded-xl border transition duration-200 resize-none shadow-xs ${
                  error
                    ? 'bg-slate-50 text-slate-400 border-slate-200 opacity-40 select-none'
                    : 'bg-slate-50 text-slate-800 border-slate-200'
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* File to Base64 Encoder */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
        <div>
          <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
            <FileUp className="h-4 w-4 text-blue-600" />
            File to Base64 Data URI Converter
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Convert small assets (images, icons, keyfiles) directly into base64 data strings for inline embeddings.
          </p>
        </div>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
            isDragOver
              ? 'border-blue-500 bg-blue-50/10'
              : 'border-slate-200 hover:border-slate-300 bg-slate-55'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="p-3 bg-blue-55 border border-blue-100 rounded-full text-blue-600 shadow-xs">
              <FileUp className="h-6 w-6" />
            </div>
            <p className="text-sm font-medium text-slate-700">
              Drag & drop file here, or <span className="text-blue-600 font-semibold underline">browse</span>
            </p>
            <p className="text-xs text-slate-400">
              Compatible with any formats (PNG, SVG, JSON, MP3). Max size 5MB recommended.
            </p>
          </div>
        </div>

        {fileDetails && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-start gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-800 truncate max-w-xs sm:max-w-md">
                  📄 {fileDetails.name}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Type: <span className="font-mono text-slate-600">{fileDetails.type}</span> | Size: <span className="font-mono text-slate-600">{formatFileSize(fileDetails.size)}</span>
                </p>
              </div>
              <button
                onClick={() => setFileDetails(null)}
                type="button"
                className="text-xs text-slate-500 hover:text-slate-800 bg-white px-2 py-1 rounded border border-slate-200 transition cursor-pointer shadow-xs"
              >
                Clear File
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400">Data URI / Base64 Output</span>
                <div className="flex gap-2">
                  <button
                    onClick={handleCopyFileBase64}
                    type="button"
                    className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium px-2.5 py-1 rounded transition flex items-center gap-1 shadow-xs border border-blue-700 cursor-pointer"
                  >
                    <Clipboard className="h-3 w-3" />
                    Copy Data URI
                  </button>
                  <button
                    onClick={() => {
                      // copy pure base64 without data URI scheme header if it exists
                      const base64Only = fileDetails.base64.split(',')[1] || fileDetails.base64;
                      navigator.clipboard.writeText(base64Only);
                      alert('Pure Base64 string copied!');
                    }}
                    type="button"
                    className="text-xs bg-white hover:bg-slate-50 text-slate-700 font-medium px-2.5 py-1 rounded border border-slate-200 transition flex items-center gap-1 shadow-xs cursor-pointer"
                  >
                    Copy Pure base64
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                value={fileDetails.base64}
                className="w-full h-[100px] bg-white text-slate-600 font-mono text-[11px] p-2 pr-4 rounded-lg border border-slate-200 focus:outline-none resize-none"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}