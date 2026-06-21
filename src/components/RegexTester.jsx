import React, { useState, useEffect } from 'react';
import { Search, Info, Settings, AlertCircle, FileText, CheckCircle2, ChevronRight } from 'lucide-react';

export default function RegexTester() {
  const [pattern, setPattern] = useState('[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}');
  const [flags, setFlags] = useState({
    g: true,
    i: true,
    m: false,
    s: false,
    u: false
  });
  const [testText, setTestText] = useState('Contact us at support@example.com or marketing@devtoolbox.org for queries.\nOther text here with normal numbers like 12345.');
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState(null);

  const getFlagsString = () => {
    let f = '';
    if (flags.g) f += 'g';
    if (flags.i) f += 'i';
    if (flags.m) f += 'm';
    if (flags.s) f += 's';
    if (flags.u) f += 'u';
    return f;
  };

  const handleFlagToggle = (flagKey) => {
    setFlags(prev => ({
      ...prev,
      [flagKey]: !prev[flagKey]
    }));
  };

  useEffect(() => {
    if (!pattern) {
      setMatches([]);
      setError(null);
      return;
    }

    try {
      const activeFlags = getFlagsString();
      const regex = new RegExp(pattern, activeFlags);
      setError(null);

      // Reset matches
      const foundMatches = [];
      const textToTest = testText;

      if (activeFlags.includes('g')) {
        let match;
        let iterationGuard = 0;
        // Avoid infinite loop if regex matches empty string
        while ((match = regex.exec(textToTest)) !== null) {
          if (iterationGuard++ > 5000) {
            break; // Guard against infinite match loops
          }
          foundMatches.push({
            text: match[0],
            index: match.index,
            length: match[0].length,
            groups: match.slice(1) // sub-groups
          });
          if (match.index === regex.lastIndex) {
            regex.lastIndex++;
          }
        }
      } else {
        const match = textToTest.match(regex);
        if (match) {
          foundMatches.push({
            text: match[0],
            index: match.index ?? 0,
            length: match[0].length,
            groups: match.slice(1)
          });
        }
      }

      setMatches(foundMatches);
    } catch (err) {
      setError(err?.message || 'Regex Syntax Error');
      setMatches([]);
    }
  }, [pattern, flags, testText]);

  // Generate highlighted HTML string
  const renderHighlightedText = () => {
    if (error || !pattern || matches.length === 0) {
      return <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-300">{testText || 'Paste test text above...'}</div>;
    }

    try {
      const activeFlags = getFlagsString();
      const regex = new RegExp(pattern, activeFlags.includes('g') ? activeFlags : activeFlags + 'g');
      
      const elements = [];
      let lastIndex = 0;
      let text = testText;
      let match;
      let guard = 0;

      while ((match = regex.exec(text)) !== null) {
        if (guard++ > 2000) break;
        const matchIndex = match.index;
        const matchText = match[0];

        // Non-matching prefix
        if (matchIndex > lastIndex) {
          elements.push(
            <span key={`text-${lastIndex}`}>{text.substring(lastIndex, matchIndex)}</span>
          );
        }

        // Highlight matching chunk
        elements.push(
          <mark
            key={`match-${matchIndex}`}
            className="bg-blue-50 text-blue-900 border-b-2 border-blue-600 font-semibold px-0.5 rounded-sm select-all"
            title={`Match: "${matchText}"`}
          >
            {matchText}
          </mark>
        );

        lastIndex = regex.lastIndex;
        if (matchText.length === 0) {
          regex.lastIndex++;
        }
      }

      if (lastIndex < text.length) {
        elements.push(<span key={`text-end`}>{text.substring(lastIndex)}</span>);
      }

      return (
        <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed">
          {elements}
        </div>
      );
    } catch (e) {
      return <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-300">{testText}</div>;
    }
  };

  return (
    <div className="space-y-6" id="regex-tester">
      {/* Title */}
      <div>
        <h2 className="text-xl font-display font-semibold text-slate-900 flex items-center gap-2">
          <Search className="h-5 w-5 text-blue-600" />
          Interactive Regex Tester
        </h2>
        <p className="text-sm text-slate-500">
          Write and validate regular expressions against standard multi-line content with live diagnostic highlights.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Editor Settings (Left Column) */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Regex Pattern Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                Regular Expression Pattern
              </label>
              
              {/* Flags selection */}
              <div className="flex flex-wrap items-center gap-2 bg-slate-100 p-1 rounded-lg border border-slate-200">
                {(['g', 'i', 'm', 's', 'u']).map((flag) => {
                  const labelMap = { g: 'global', i: 'ignorecase', m: 'multiline', s: 'dotAll', u: 'unicode' };
                  const isActive = flags[flag];
                  return (
                    <button
                      key={flag}
                      onClick={() => handleFlagToggle(flag)}
                      type="button"
                      title={labelMap[flag]}
                      className={`px-2 py-0.5 text-xs font-mono rounded font-semibold transition cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {flag}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1">
              <span className="text-blue-600 font-semibold font-mono text-lg select-none">/</span>
              <input
                type="text"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder="Enter regex pattern here... e.g. [a-z]+"
                className="w-full bg-transparent text-slate-800 font-mono text-sm py-2 focus:outline-none placeholder-slate-405"
              />
              <span className="text-blue-600 font-semibold font-mono text-lg select-none">/</span>
              <span className="text-slate-500 font-mono text-sm pr-2">{getFlagsString() || '-'}</span>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex gap-2">
                <AlertCircle className="h-4.5 w-4.5 text-red-600 mt-0.5 shrink-0" />
                <div>
                  <h4 className="text-xs font-semibold text-red-800">Invalid Regex Expression</h4>
                  <p className="text-[11px] text-red-700 font-mono mt-0.5">{error}</p>
                </div>
              </div>
            )}
          </div>

          {/* Test Subject Input Core */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
                Test Subject String
              </label>
              <button
                type="button"
                onClick={() => setTestText('Sample emails: user@gmail.com, admin@system-level.co, web_master@domain.xyz\nSample numbers: +1 (555) 019-2834, 12-34-56')}
                className="text-xs text-blue-600 hover:text-blue-800 hover:underline transition font-semibold cursor-pointer"
              >
                Insert Test Corpus
              </button>
            </div>

            <textarea
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              placeholder="Paste text contents here to test your regex matches..."
              className="w-full h-44 bg-white text-slate-800 font-mono text-sm p-4 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-105"
            />
          </div>

          {/* Highlights Display */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-xs">
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">
              Match Highlights
            </label>
            <div className="w-full max-h-44 overflow-y-auto bg-slate-50 border border-slate-200 rounded-xl p-4 shadow-inner min-h-[50px] text-slate-805">
              {renderHighlightedText()}
            </div>
          </div>
        </div>

        {/* Sidebar Diagnostics Column */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 h-[550px] flex flex-col justify-between shadow-xs">
          <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <FileText className="h-4 w-4 text-blue-600" />
                Matches found
              </h3>
              <span className="px-2 py-0.5 text-[10px] bg-blue-50 border border-blue-105 text-blue-700 rounded-full font-mono font-bold select-none">
                {matches.length} matches
              </span>
            </div>

            {/* List scroll */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {matches.length > 0 ? (
                matches.map((match, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-150 rounded-xl p-3 space-y-2 hover:border-slate-250 transition">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-mono text-xs">
                        <ChevronRight className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        <span className="text-slate-500 font-semibold">Match #{idx + 1}</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        Index: {match.index} – {match.index + match.length}
                      </span>
                    </div>

                    <div className="p-1.5 px-2 bg-blue-50/70 border border-blue-100 rounded text-xs font-mono text-blue-700 line-clamp-2 select-all">
                      {match.text}
                    </div>

                    {/* Groups info */}
                    {match.groups && match.groups.length > 0 && match.groups.some((g) => g !== undefined) && (
                      <div className="pt-1.5 space-y-1 border-t border-slate-100">
                        <span className="text-[9px] text-slate-400 uppercase tracking-widest font-semibold block">Capturing Groups:</span>
                        <div className="space-y-1">
                          {match.groups.map((groupVal, gIdx) => {
                            if (groupVal === undefined) return null;
                            return (
                              <div key={gIdx} className="flex gap-1.5 font-mono text-[10px]">
                                <span className="text-slate-550">Group {gIdx + 1}:</span>
                                <span className="text-emerald-600 font-semibold truncate select-all">"{groupVal}"</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-1.5 text-slate-400 text-xs">
                  <CheckCircle2 className="h-6 w-6 text-slate-300" />
                  <p>No active matches found.</p>
                  <p className="text-[10px] text-slate-400">Ensure flags or subject string match your test criteria.</p>
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 space-y-1.5 border border-slate-200 text-[11px] text-slate-500 leading-relaxed shrink-0">
            <div className="flex items-center gap-1.5 text-slate-700 font-semibold font-medium">
              <Info className="h-3.5 w-3.5 text-blue-600" />
              <span>Regex Reference</span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] font-mono pt-1 text-slate-500">
              <div><span className="text-blue-600 font-bold">\d</span> Any digit [0-9]</div>
              <div><span className="text-blue-600 font-bold">\w</span> Word character</div>
              <div><span className="text-blue-600 font-bold">\s</span> Whitespace</div>
              <div><span className="text-blue-600 font-bold">.</span> Any char except \n</div>
              <div><span className="text-blue-600 font-bold">^</span> Start of line</div>
              <div><span className="text-blue-600 font-bold">$</span> End of line</div>
              <div><span className="text-blue-600 font-bold">+</span> 1+ times</div>
              <div><span className="text-blue-600 font-bold">*</span> 0+ times</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}