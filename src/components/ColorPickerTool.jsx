import React, { useState, useEffect } from 'react';
import { Palette, Copy, Check, Eye, HelpCircle, ShieldCheck, RefreshCw } from 'lucide-react';

export default function ColorPickerTool() {
  const [color, setColor] = useState('#6366f1'); // hex representation
  const [alpha, setAlpha] = useState(1); // 0 to 1
  const [copiedKey, setCopiedKey] = useState(null);

  // Hex helper conversions
  const hexToRgb = (hex) => {
    const cleanHex = hex.replace(/^#/, '');
    const bigint = parseInt(cleanHex, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return { r, g, b };
  };

  const rgbToHsl = (r, g, b) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) {
        h = (g - b) / d + (g < b ? 6 : 0);
      } else if (max === g) {
        h = (b - r) / d + 2;
      } else {
        h = (r - g) / d + 4;
      }
      h /= 6;
    }

    return {
      h: Math.round(h * 360),
      s: Math.round(s * 100),
      l: Math.round(l * 100),
    };
  };



  // Safe checks
  const rgbObj = hexToRgb(color);
  const hslObj = rgbToHsl(rgbObj.r, rgbObj.g, rgbObj.b);

  // Formatted output text feeds
  const hexVal = color;
  const rgbVal = `rgb(${rgbObj.r}, ${rgbObj.g}, ${rgbObj.b})`;
  const rgbaVal = `rgba(${rgbObj.r}, ${rgbObj.g}, ${rgbObj.b}, ${alpha.toFixed(2)})`;
  const hslVal = `hsl(${hslObj.h}, ${hslObj.s}%, ${hslObj.l}%)`;
  const hslaVal = `hsla(${hslObj.h}, ${hslObj.s}%, ${hslObj.l}%, ${alpha.toFixed(2)})`;

  // WCAG Relative luminance & contrast ratio checker math
  const getRelativeLuminance = (r, g, b) => {
    const a = [r, g, b].map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };

  const getContrastRatio = (lum1, lum2) => {
    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);
    return (brightest + 0.05) / (darkest + 0.05);
  };

  const itemLuminance = getRelativeLuminance(rgbObj.r, rgbObj.g, rgbObj.b);
  const whiteLuminance = getRelativeLuminance(255, 255, 255);
  const blackLuminance = getRelativeLuminance(0, 0, 0);

  const whiteContrast = getContrastRatio(itemLuminance, whiteLuminance);
  const blackContrast = getContrastRatio(itemLuminance, blackLuminance);

  // WCAG 2.0 Compliance results
  const checkCompliance = (ratio) => {
    return {
      aaNormal: ratio >= 4.5,
      aaLarge: ratio >= 3.0,
      aaaNormal: ratio >= 7.0,
      aaaLarge: ratio >= 4.5,
    };
  };

  const whiteCompliance = checkCompliance(whiteContrast);
  const blackCompliance = checkCompliance(blackContrast);



  const handleCopy = (text, keyName) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyName);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="space-y-6" id="color-picker">
      {/* Title */}
      <div>
        <h2 className="text-xl font-display font-semibold text-slate-900 flex items-center gap-2">
          <Palette className="h-5 w-5 text-blue-600" />
          Color Picker & Palette Generator
        </h2>
        <p className="text-sm text-slate-500">
          Select or fine-tune color formats, preview WCAG contrast ratios, and extract complementary color schemes.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Color interactive input widget (Left col / 5 cols wide) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-5 shadow-xs">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
              Interactive Selector
            </h3>

            {/* Stage Preview Box */}
            <div
              className="w-full h-36 rounded-xl border border-slate-200 shadow-xs flex flex-col items-center justify-center p-4 text-center select-none"
              style={{ backgroundColor: color, opacity: alpha }}
            >
              <span
                className="text-xs font-mono font-bold px-2.5 py-1 bg-black/60 text-white rounded-md tracking-wider filter drop-shadow-xs"
                style={{
                  color: whiteContrast > blackContrast ? '#FFFFFF' : '#000000',
                }}
              >
                {color.toUpperCase()} ({Math.round(alpha * 100)}%)
              </span>
            </div>

            {/* Slider / Chrome Picker */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="w-14 h-14 bg-slate-100 border border-slate-200 rounded-xl cursor-pointer p-0.5 focus:outline-none"
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">HEX Code Entry</span>
                  <input
                    type="text"
                    value={color}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
                        setColor(val);
                      } else if (val.startsWith('#') && val.length <= 7) {
                        setColor(val);
                      } else if (!val.startsWith('#') && val.length <= 6) {
                        setColor('#' + val);
                      }
                    }}
                    maxLength={7}
                    className="w-full bg-white font-mono text-sm py-1.5 px-3 rounded-lg border border-slate-200 text-blue-600 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Alpha slider */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-505 uppercase tracking-wide text-[10px] font-semibold">Alpha Transparency</span>
                  <span className="font-mono text-blue-600 font-bold">{Math.round(alpha * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={alpha}
                  onChange={(e) => setAlpha(parseFloat(e.target.value))}
                  className="w-full accent-blue-650 h-1.5 bg-slate-200 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Value conversions & palette (Right col / 7 cols wide) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Conversions Card */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4 shadow-xs">
            <h3 className="text-xs font-semibold text-slate-905 uppercase tracking-wider pb-2 border-b border-slate-100">
              Format Conversions
            </h3>

            <div className="space-y-3 font-mono text-xs">
              {/* HEX */}
              <div className="flex items-center justify-between gap-3 p-2 bg-slate-50 rounded-xl border border-slate-150">
                <span className="text-slate-500 w-12 text-center text-[10px] font-sans font-bold">HEX</span>
                <span className="text-slate-800 flex-1 select-all">{hexVal.toUpperCase()}</span>
                <button
                  onClick={() => handleCopy(hexVal.toUpperCase(), 'hex')}
                  type="button"
                  className="p-1 px-2 border border-slate-200 hover:bg-white rounded text-slate-500 hover:text-slate-800 transition cursor-pointer shadow-xs"
                >
                  {copiedKey === 'hex' ? <Check className="h-3 w-3 text-blue-600" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>

              {/* RGB */}
              <div className="flex items-center justify-between gap-3 p-2 bg-slate-50 rounded-xl border border-slate-150">
                <span className="text-slate-500 w-12 text-center text-[10px] font-sans font-bold">RGB</span>
                <span className="text-slate-800 flex-1 select-all">{rgbVal}</span>
                <button
                  onClick={() => handleCopy(rgbVal, 'rgb')}
                  type="button"
                  className="p-1 px-2 border border-slate-200 hover:bg-white rounded text-slate-500 hover:text-slate-800 transition cursor-pointer shadow-xs"
                >
                  {copiedKey === 'rgb' ? <Check className="h-3 w-3 text-blue-600" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>

              {/* RGBA */}
              <div className="flex items-center justify-between gap-3 p-2 bg-slate-50 rounded-xl border border-slate-150">
                <span className="text-slate-500 w-12 text-center text-[10px] font-sans font-bold flex shrink-0 justify-center">RGBA</span>
                <span className="text-slate-800 flex-1 select-all text-xs truncate">{rgbaVal}</span>
                <button
                  onClick={() => handleCopy(rgbaVal, 'rgba')}
                  type="button"
                  className="p-1 px-2 border border-slate-200 hover:bg-white rounded text-slate-500 hover:text-slate-800 transition cursor-pointer shadow-xs"
                >
                  {copiedKey === 'rgba' ? <Check className="h-3 w-3 text-blue-600" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>

              {/* HSL */}
              <div className="flex items-center justify-between gap-3 p-2 bg-slate-50 rounded-xl border border-slate-150">
                <span className="text-slate-500 w-12 text-center text-[10px] font-sans font-bold">HSL</span>
                <span className="text-slate-800 flex-1 select-all">{hslVal}</span>
                <button
                  onClick={() => handleCopy(hslVal, 'hsl')}
                  type="button"
                  className="p-1 px-2 border border-slate-200 hover:bg-white rounded text-slate-500 hover:text-slate-800 transition cursor-pointer shadow-xs"
                >
                  {copiedKey === 'hsl' ? <Check className="h-3 w-3 text-blue-600" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>

              {/* HSLA */}
              <div className="flex items-center justify-between gap-3 p-2 bg-slate-50 rounded-xl border border-slate-150">
                <span className="text-slate-500 w-12 text-center text-[10px] font-sans font-bold flex shrink-0 justify-center">HSLA</span>
                <span className="text-slate-800 flex-1 select-all text-xs truncate">{hslaVal}</span>
                <button
                  onClick={() => handleCopy(hslaVal, 'hsla')}
                  type="button"
                  className="p-1 px-2 border border-slate-200 hover:bg-white rounded text-slate-500 hover:text-slate-800 transition cursor-pointer shadow-xs"
                >
                  {copiedKey === 'hsla' ? <Check className="h-3 w-3 text-blue-600" /> : <Copy className="h-3 w-3" />}
                </button>
              </div>
            </div>
          </div>


          {/* WCAG Accessibility / Contrast Compliance HUD */}
          <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4 shadow-xs">
            <h3 className="text-xs font-semibold text-slate-905 uppercase tracking-wider pb-2 border-b border-slate-100">
              WCAG 2.0 Web Accessibility Contrast Checker
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* White Background check */}
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-705 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-white border border-slate-305" />
                    On White (#FFF)
                  </span>
                  <span className="font-mono font-extrabold text-blue-600">{whiteContrast.toFixed(2)} : 1</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-sans">
                  <div className="flex items-center justify-between p-1 bg-white rounded px-1.5 border border-slate-100 shadow-2xs">
                    <span className="text-slate-400">AA Normal:</span>
                    <span className={`font-bold px-1 rounded ${whiteCompliance.aaNormal ? 'text-emerald-700 bg-emerald-500/10' : 'text-red-700 bg-red-500/10'}`}>
                      {whiteCompliance.aaNormal ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-1 bg-white rounded px-1.5 border border-slate-100 shadow-2xs">
                    <span className="text-slate-404">AAA Normal:</span>
                    <span className={`font-bold px-1 rounded ${whiteCompliance.aaaNormal ? 'text-emerald-700 bg-emerald-500/10' : 'text-red-700 bg-red-500/10'}`}>
                      {whiteCompliance.aaaNormal ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-1 bg-white rounded px-1.5 border border-slate-100 shadow-2xs">
                    <span className="text-slate-404">AA Large:</span>
                    <span className={`font-bold px-1 rounded ${whiteCompliance.aaLarge ? 'text-emerald-700 bg-emerald-500/10' : 'text-red-700 bg-red-500/10'}`}>
                      {whiteCompliance.aaLarge ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-1 bg-white rounded px-1.5 border border-slate-100 shadow-2xs">
                    <span className="text-slate-404">AAA Large:</span>
                    <span className={`font-bold px-1 rounded ${whiteCompliance.aaaLarge ? 'text-emerald-700 bg-emerald-500/10' : 'text-red-700 bg-red-500/10'}`}>
                      {whiteCompliance.aaaLarge ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Black background check */}
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 space-y-2.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-705 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-black border border-slate-950" />
                    On Black (#000)
                  </span>
                  <span className="font-mono font-extrabold text-blue-600">{blackContrast.toFixed(2)} : 1</span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-sans">
                  <div className="flex items-center justify-between p-1 bg-white rounded px-1.5 border border-slate-105 shadow-2xs">
                    <span className="text-slate-400">AA Normal:</span>
                    <span className={`font-bold px-1 rounded ${blackCompliance.aaNormal ? 'text-emerald-700 bg-emerald-500/10' : 'text-red-700 bg-red-505/10'}`}>
                      {blackCompliance.aaNormal ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-1 bg-white rounded px-1.5 border border-slate-105 shadow-2xs">
                    <span className="text-slate-400">AAA Normal:</span>
                    <span className={`font-bold px-1 rounded ${blackCompliance.aaaNormal ? 'text-emerald-700 bg-emerald-500/10' : 'text-red-700 bg-red-505/10'}`}>
                      {blackCompliance.aaaNormal ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-1 bg-white rounded px-1.5 border border-slate-105 shadow-2xs">
                    <span className="text-slate-400">AA Large:</span>
                    <span className={`font-bold px-1 rounded ${blackCompliance.aaLarge ? 'text-emerald-700 bg-emerald-500/10' : 'text-red-700 bg-red-505/10'}`}>
                      {blackCompliance.aaLarge ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-1 bg-white rounded px-1.5 border border-slate-105 shadow-2xs">
                    <span className="text-slate-400">AAA Large:</span>
                    <span className={`font-bold px-1 rounded ${blackCompliance.aaaLarge ? 'text-emerald-700 bg-emerald-500/10' : 'text-red-700 bg-red-505/10'}`}>
                      {blackCompliance.aaaLarge ? 'PASS' : 'FAIL'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}