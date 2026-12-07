import React from 'react'
import { Link } from 'react-router-dom'
import { Compass, Database, GitBranch, Cpu, ExternalLink, ShieldCheck } from 'lucide-react'
import Logo from '../common/Logo'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Col 1: Brand & Course */}
          <div className="md:col-span-1 space-y-3">
            <Logo size="sm" showBadge={false} />
            <p className="text-xs text-slate-500 leading-relaxed">
              BEACON is an inverted-index research search platform engineered for the arXiv publication dataset as part of the CS 250 Data Structures &amp; Algorithms curriculum.
            </p>
            <div className="text-[11px] text-slate-400 font-mono">
              NUST SEECS &bull; Fall Semester
            </div>
          </div>

          {/* Col 2: Engineering Specs */}
          <div>
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
              DSA Architecture
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5 text-indigo-600" />
                <span>32-Barrel Inverted Index</span>
              </li>
              <li className="flex items-center gap-2">
                <GitBranch className="w-3.5 h-3.5 text-indigo-600" />
                <span>Trie Prefix Autocomplete</span>
              </li>
              <li className="flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-indigo-600" />
                <span>DocStore &amp; In-memory Delta</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                <span>TF-IDF Score + Freshness Bonus</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Research Navigation */}
          <div>
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Navigation
            </h4>
            <ul className="space-y-2 text-xs text-slate-600">
              <li>
                <Link to="/" className="hover:text-blue-900 transition-colors">
                  Search Engine
                </Link>
              </li>
              <li>
                <Link to="/add" className="hover:text-blue-900 transition-colors">
                  Manual Ingestion &amp; Batch Upload
                </Link>
              </li>
              <li>
                <a
                  href="https://arxiv.org/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-blue-900 transition-colors"
                >
                  arXiv Open Archive <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/Sarah-Shahid/searchEngine_beacon"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 hover:text-blue-900 transition-colors"
                >
                  GitHub Source Code <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Dataset & Responsibility */}
          <div>
            <h4 className="text-xs font-semibold text-slate-900 uppercase tracking-wider mb-3">
              Project Specification
            </h4>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-500">Corpus size:</span>
                <span className="font-semibold text-slate-800">55,000 papers</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">License:</span>
                <span className="font-semibold text-slate-800">CC0 (Public Domain)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Frontend:</span>
                <span className="font-semibold text-indigo-700">Person C (Product)</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            &copy; {new Date().getFullYear()} BEACON Search Engine. Built for NUST SEECS CS 250.
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              API Status: Ready
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
