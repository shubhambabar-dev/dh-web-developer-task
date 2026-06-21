import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  FileJson,
  Binary,
  Sparkles,
  Search,
  Calendar,
  KeyRound,
  FileCode,
  Palette,
  Menu,
  X,
  Code2,
  ChevronRight,
  Info,
  Clock,
  Heart
} from 'lucide-react';

import JSONFormatter from './components/JsonFormatter.jsx';
import Base64Tool from './components/Base64Tool.jsx';
import UUIDGenerator from './components/UUIDGenerator.jsx';
import RegexTester from './components/RegexTester.jsx';
import TimestampConverter from './components/TimestampConverter.jsx';
import HashGenerator from './components/HashGenerator.jsx';
import JWTDecoder from './components/JWTDecoder.jsx';
import ColorPickerTool from './components/ColorPickerTool.jsx';

const TOOLS = [
  {
    id: 'jsonFormatter',
    name: 'JSON Formatter',
    description: 'Format, validate, and minify JSON strings',
    category: 'Data'
  },
  {
    id: 'base64',
    name: 'Base64 Encoder/Decoder',
    description: 'Convert strings and files to/from Base64',
    category: 'Encoding/Token'
  },
  {
    id: 'uuid',
    name: 'UUID v4 Generator',
    description: 'Generate standard secure UUID v4 tokens',
    category: 'Utility'
  },
  {
    id: 'regex',
    name: 'Regex Tester',
    description: 'Write & test regular expressions live',
    category: 'Utility'
  },
  {
    id: 'timestamp',
    name: 'Timestamp Converter',
    description: 'Epoch timestamps to human-readable dates',
    category: 'Utility'
  },
  {
    id: 'hash',
    name: 'Hash Generator',
    description: 'Generate secure cryptographic digests',
    category: 'Encoding/Token'
  },
  {
    id: 'jwtDecoder',
    name: 'JWT Decoder',
    description: 'Unpack claims & inspect token metadata',
    category: 'Encoding/Token'
  },
  {
    id: 'colorPicker',
    name: 'Color Picker & Contrast',
    description: 'Compare contrast compliance & pick hex',
    category: 'Design'
  }
];

export default function App() {
  const [activeToolId, setActiveToolId] = useState('jsonFormatter');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Filter tools based on search query
  const filteredTools = TOOLS.filter((tool) =>
    tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    tool.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeTool = TOOLS.find((t) => t.id === activeToolId) || TOOLS[0];

  const getToolIcon = (id) => {
    switch (id) {
      case 'jsonFormatter':
        return <FileJson className="h-4.5 w-4.5" />;
      case 'base64':
        return <Binary className="h-4.5 w-4.5" />;
      case 'uuid':
        return <Sparkles className="h-4.5 w-4.5" />;
      case 'regex':
        return <Search className="h-4.5 w-4.5" />;
      case 'timestamp':
        return <Calendar className="h-4.5 w-4.5" />;
      case 'hash':
        return <KeyRound className="h-4.5 w-4.5" />;
      case 'jwtDecoder':
        return <FileCode className="h-4.5 w-4.5" />;
      case 'colorPicker':
        return <Palette className="h-4.5 w-4.5" />;
      default:
        return <Code2 className="h-4.5 w-4.5" />;
    }
  };

  const renderActiveTool = () => {
    switch (activeToolId) {
      case 'jsonFormatter':
        return <JSONFormatter />;
      case 'base64':
        return <Base64Tool />;
      case 'uuid':
        return <UUIDGenerator />;
      case 'regex':
        return <RegexTester />;
      case 'timestamp':
        return <TimestampConverter />;
      case 'hash':
        return <HashGenerator />;
      case 'jwtDecoder':
        return <JWTDecoder />;
      case 'colorPicker':
        return <ColorPickerTool />;
      default:
        return <JSONFormatter />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col md:flex-row font-sans selection:bg-blue-150">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between px-5 py-4 bg-white border-b border-slate-200 sticky top-0 z-50 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl border border-blue-100">
            <Code2 className="h-5 w-5" />
          </div>
          <span className="font-display font-bold text-base tracking-tight text-slate-900">DevToolbox</span>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          type="button"
          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-lg border border-slate-200 transition"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Sidebar for Desktop navigation */}
      <aside
        className={`fixed md:sticky top-0 left-0 bottom-0 z-40 w-72 bg-white md:bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-300 transform md:transform-none ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        } shrink-0`}
      >
        <div className="flex-1 flex flex-col min-h-0 pt-6 px-4 space-y-6">
          {/* Brand block */}
          <div className="hidden md:flex items-center gap-3 px-2">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100 shadow-xs">
              <Code2 className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display font-black text-lg tracking-tight text-slate-900 block">
                Developer Toolbox
              </span>
              <span className="text-[10px] text-blue-600 bg-blue-50/80 px-1.5 py-0.5 rounded font-mono tracking-wider uppercase font-semibold">
                ⭐ v1.0.0 Stable
              </span>
            </div>
          </div>

          {/* Search tool block */}
          <div className="relative px-1">
            <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Search utility tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 text-slate-800 text-xs py-2 pl-9 pr-4 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-100 transition duration-150 placeholder-slate-400 font-medium"
            />
          </div>

          {/* Router categories */}
          <div className="flex-1 overflow-y-auto space-y-5 px-1 py-1">
            {['Data', 'Encoding/Token', 'Utility', 'Design'].map((category) => {
              const categoryTools = filteredTools.filter((t) => t.category === category);
              if (categoryTools.length === 0) return null;

              return (
                <div key={category} className="space-y-1.5">
                  <h4 className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest pl-2">
                    {category}
                  </h4>
                  <div className="space-y-1">
                    {categoryTools.map((tool) => {
                      const isActive = activeToolId === tool.id;
                      return (
                        <button
                          key={tool.id}
                          onClick={() => {
                            setActiveToolId(tool.id);
                            setMobileMenuOpen(false);
                          }}
                          type="button"
                          className={`w-full flex items-center justify-between p-2.5 px-3 rounded-xl transition-all duration-150 text-left border ${
                            isActive
                              ? 'bg-blue-50 border-blue-100 text-blue-700 font-semibold shadow-xs'
                              : 'bg-transparent border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`p-1 rounded-lg ${isActive ? 'text-blue-600' : 'text-slate-400'}`}>
                              {getToolIcon(tool.id)}
                            </div>
                            <span className="text-xs tracking-wide">{tool.name}</span>
                          </div>
                          {isActive && <ChevronRight className="h-3.5 w-3.5 text-blue-600" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {filteredTools.length === 0 && (
              <div className="text-center py-6 text-xs text-slate-450">
                No tools found for "{searchQuery}"
              </div>
            )}
          </div>
        </div>

        {/* Footer info box */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 text-[10px] text-slate-400 flex flex-col gap-1 text-center shrink-0">
          <p className="flex items-center justify-center gap-1">
            Crafted with <Heart className="h-3 w-3 text-red-500 inline-block fill-red-500/20" /> for developers
          </p>
          <p className="font-mono text-[9px] text-slate-400 font-semibold">
            SECURE &bull; LOCAL ONLY &bull; SANDBOXED
          </p>
        </div>
      </aside>

      {/* Overlay backdrop when Mobile Menu is active */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-30 md:hidden"
        />
      )}

      {/* Main Container Stage */}
      <main className="flex-1 p-5 md:p-8 lg:p-10 pt-6 min-w-0 max-w-7xl mx-auto space-y-6 w-full h-full">
        {/* Page title panel */}
        <div className="flex justify-between items-start md:items-center border-b border-slate-200 pb-5">
          <div>
            <div className="flex items-center gap-1 px-1 text-[10px] font-bold text-blue-600 uppercase tracking-widest leading-none mb-1">
              <span>Dev Toolbox</span>
              <span>/</span>
              <span className="text-slate-400">{activeTool.category}</span>
            </div>
            <h1 className="text-2xl font-display font-black text-slate-900 leading-tight tracking-tight">
              {activeTool.name}
            </h1>
          </div>

          <div className="hidden sm:flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-500 shadow-xs">
            <Clock className="h-3.5 w-3.5 text-blue-500" />
            <span className="font-mono text-slate-600 font-medium font-semibold">Offline Sandbox Secure</span>
          </div>
        </div>

        {/* Dynamic Route View stage */}
        <div className="relative overflow-hidden min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeToolId}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
            >
              {renderActiveTool()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}