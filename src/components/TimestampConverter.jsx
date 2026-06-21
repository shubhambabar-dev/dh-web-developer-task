import React, { useState, useEffect } from 'react';
import { Calendar, Clock, ChevronRight, RefreshCw, Layers, MapPin, Globe } from 'lucide-react';

export default function TimestampConverter() {
  const [now, setNow] = useState(new Date());
  
  // Realtime clock feed state
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Epoch to Date converter state
  const [epochInput, setEpochInput] = useState('');
  const [epochError, setEpochError] = useState(null);
  const [epochResults, setEpochResults] = useState(null);

  // Date to Epoch converter state
  const [dateInput, setDateInput] = useState('');
  const [dateResults, setDateResults] = useState(null);

  const handleEpochConvert = (val) => {
    setEpochInput(val);
    if (!val.trim()) {
      setEpochResults(null);
      setEpochError(null);
      return;
    }

    try {
      const num = parseInt(val, 10);
      if (isNaN(num)) {
        throw new Error('Not a valid integer timestamp');
      }

      // Check if seconds or milliseconds
      // Multi-digit detection rule: Standard 10 digits is seconds, 13 digits is milliseconds
      let date;
      if (val.length <= 10) {
        date = new Date(num * 1000);
      } else {
        date = new Date(num);
      }

      if (isNaN(date.getTime())) {
        throw new Error('Date is invalid (out of bounds)');
      }

      setEpochError(null);

      // Relative description generator
      const diffMs = Date.now() - date.getTime();
      const diffSecs = Math.abs(Math.floor(diffMs / 1000));
      let relative = '';
      if (diffSecs < 60) relative = `${diffSecs}s ago`;
      else if (diffSecs < 3600) relative = `${Math.floor(diffSecs / 60)}m ago`;
      else if (diffSecs < 86400) relative = `${Math.floor(diffSecs / 3600)}h ago`;
      else relative = `${Math.floor(diffSecs / 86400)} days ago`;

      if (diffMs < 0) {
        relative = `In ${relative.replace(' ago', '')}`;
      }

      setEpochResults({
        local: date.toLocaleString(),
        utc: date.toUTCString(),
        iso: date.toISOString(),
        dayOfWeek: date.toLocaleDateString(undefined, { weekday: 'long' }),
        relative
      });
    } catch (err) {
      setEpochError(err?.message || 'Invalid Timestamp');
      setEpochResults(null);
    }
  };

  const handleDateConvert = (val) => {
    setDateInput(val);
    if (!val.trim()) {
      setDateResults(null);
      return;
    }

    const testDate = new Date(val);
    if (isNaN(testDate.getTime())) {
      setDateResults(null);
      return;
    }

    const ms = testDate.getTime();
    setDateResults({
      seconds: Math.floor(ms / 1000),
      milliseconds: ms
    });
  };

  const handleSetEpochToCurrent = () => {
    const currentMs = Date.now();
    const currentMsStr = currentMs.toString();
    handleEpochConvert(currentMsStr);
  };

  const handleSetDateToCurrent = () => {
    const d = new Date();
    // Format to yyyy-MM-ddTHH:mm:ss for datetime-local picker input compatibility
    const tzOffset = d.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(Date.now() - tzOffset)).toISOString().slice(0, 19);
    handleDateConvert(localISOTime);
  };

  // Convert now state to simple UI epoch copies
  const currentSeconds = Math.floor(now.getTime() / 1000);
  const currentMs = now.getTime();

  return (
    <div className="space-y-6" id="timestamp-converter">
      {/* Title */}
      <div>
        <h2 className="text-xl font-display font-semibold text-slate-900 flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-600" />
          Epoch Timestamp Converter
        </h2>
        <p className="text-sm text-slate-500">
          Seamlessly map back and forth between Unix Epoch timestamps and human-readable UTC/Local date configurations.
        </p>
      </div>

      {/* Realtime Live Feed HUD */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 border border-slate-200 p-5 rounded-2xl shadow-xs">
        <div className="space-y-1">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold block flex items-center gap-1">
            <Clock className="h-3 w-3 text-blue-600" />
            Current Unix Epoch
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xl font-mono font-bold text-slate-900 tracking-wider select-all">
              {currentSeconds}
            </span>
            <span className="text-xs text-slate-500 font-medium">seconds</span>
          </div>
        </div>

        <div className="space-y-1 md:border-l md:border-slate-200 md:pl-5">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold block flex items-center gap-1">
            <Globe className="h-3 w-3 text-blue-600" />
            GMT / UTC Time
          </span>
          <span className="text-sm font-mono font-medium text-slate-700 block leading-tight pt-1">
            {now.toUTCString()}
          </span>
        </div>

        <div className="space-y-1 md:border-l md:border-slate-200 md:pl-5">
          <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold block flex items-center gap-1">
            <MapPin className="h-3 w-3 text-blue-600" />
            Local Device Time
          </span>
          <span className="text-sm font-mono font-medium text-slate-700 block leading-tight pt-1">
            {now.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Converter A: Epoch -> Time */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-600" />
              Epoch Timestamp to Date
            </h3>
            <button
              onClick={handleSetEpochToCurrent}
              type="button"
              className="text-xs text-blue-700 hover:text-blue-800 transition flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100 hover:bg-blue-100/50 cursor-pointer"
            >
              Use Current Now
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
              Epoch Timestamp
            </label>
            <input
              type="text"
              value={epochInput}
              onChange={(e) => handleEpochConvert(e.target.value)}
              placeholder="E.g. 1782012920 or 1782012920000"
              className="w-full bg-white text-slate-800 font-mono text-sm py-2 px-3 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
            />
            <span className="text-[10px] text-slate-400 block">
              Auto-detects: 10-digit values as seconds, 13-digit values as milliseconds.
            </span>
          </div>

          {epochError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-600 font-mono">
              ⚠️ {epochError}
            </div>
          )}

          {epochResults && (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-150 divide-y divide-slate-200 text-xs font-mono">
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 font-medium shrink-0">GMT/UTC:</span>
                <span className="text-slate-800 text-right select-all">{epochResults.utc}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 font-medium shrink-0">Local Time:</span>
                <span className="text-slate-800 text-right select-all">{epochResults.local}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 font-medium shrink-0">ISO-8601:</span>
                <span className="text-blue-600 text-right select-all">{epochResults.iso}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4">
                <span className="text-slate-500 font-medium shrink-0">Day of Week:</span>
                <span className="text-slate-800 text-right">{epochResults.dayOfWeek}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between gap-4 border-b border-transparent">
                <span className="text-slate-500 font-medium shrink-0">Relative:</span>
                <span className="text-emerald-600 text-right font-semibold">{epochResults.relative}</span>
              </div>
            </div>
          )}
        </div>

        {/* Converter B: Time -> Epoch */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              Date String to Epoch
            </h3>
            <button
              onClick={handleSetDateToCurrent}
              type="button"
              className="text-xs text-blue-700 hover:text-blue-800 transition flex items-center gap-1 bg-blue-50 px-2.5 py-1 rounded-md border border-blue-100 hover:bg-blue-100/50 cursor-pointer"
            >
              Use Current Now
            </button>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                Interactive Date/Time Picker
              </label>
              <input
                type="datetime-local"
                value={dateInput}
                onChange={(e) => handleDateConvert(e.target.value)}
                className="w-full bg-white text-slate-800 font-mono text-sm py-2 px-3 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 cursor-pointer text-slate-700 focus:ring-1 focus:ring-blue-105"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                Or Custom Text / ISO String Input
              </label>
              <input
                type="text"
                value={dateInput}
                onChange={(e) => handleDateConvert(e.target.value)}
                placeholder="E.g. Sunday, Oct 12, 2025"
                className="w-full bg-white text-slate-800 font-mono text-sm py-2 px-3 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-105"
              />
            </div>
          </div>

          {dateResults ? (
            <div className="bg-slate-50 rounded-xl p-4 border border-slate-150 divide-y divide-slate-200 text-xs font-mono space-y-1">
              <div className="py-2.5">
                <span className="text-slate-500 font-semibold block uppercase text-[9px] tracking-wider mb-1">Seconds Epoch (Unix)</span>
                <div className="flex justify-between items-center">
                  <span className="text-blue-600 text-sm font-bold select-all">{dateResults.seconds}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(dateResults.seconds.toString());
                    }}
                    type="button"
                    className="text-[10px] text-slate-600 hover:text-slate-800 hover:bg-slate-50 bg-white border border-slate-200 px-1.5 py-0.5 rounded transition shadow-xs cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div className="py-2.5">
                <span className="text-slate-500 font-semibold block uppercase text-[9px] tracking-wider mb-1">Milliseconds Epoch</span>
                <div className="flex justify-between items-center">
                  <span className="text-emerald-600 text-sm font-bold select-all">{dateResults.milliseconds}</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(dateResults.milliseconds.toString());
                    }}
                    type="button"
                    className="text-[10px] text-slate-600 hover:text-slate-800 hover:bg-slate-50 bg-white border border-slate-200 px-1.5 py-0.5 rounded transition shadow-xs cursor-pointer"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-28 flex items-center justify-center text-slate-400 text-xs text-center border border-dashed border-slate-200 rounded-xl">
              Enter date or click 'Use Current Now' above to convert to epoch systems.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}