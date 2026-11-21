import React from 'react'
import { Database, GitBranch, Cpu, Zap, Layers, ShieldCheck, ArrowRight, BookOpen } from 'lucide-react'

export default function ArchitectureTab() {
  const specs = [
    {
      num: '01',
      title: '32-Barrel Inverted Index',
      desc: 'Postings are partitioned across 32 barrels using wordID % 32 hashing. Binary directory offsets in barrel_dir.tsv allow sub-millisecond seek() operations without loading barrels into RAM.',
      metric: '32 Barrels',
      color: 'from-blue-500/20 to-sky-500/10 border-sky-500/30 text-sky-400',
    },
    {
      num: '02',
      title: 'Trie Prefix Autocomplete',
      desc: 'Alphabetical lexicon dictionary terms are structured in an in-memory Prefix Trie. Suggestions are served in <100ms with frequency-weighted ranking as users type.',
      metric: '< 100 ms',
      color: 'from-indigo-500/20 to-violet-500/10 border-indigo-500/30 text-indigo-400',
    },
    {
      num: '03',
      title: 'Binary DocStore Seek',
      desc: 'Paper records reside in docs.jsonl. Using an 8-byte unsigned integer offset in doc_offsets.bin, fetching document N requires zero disk-scan latency.',
      metric: '55,000 Docs',
      color: 'from-purple-500/20 to-fuchsia-500/10 border-purple-500/30 text-purple-400',
    },
    {
      num: '04',
      title: 'Hybrid TF-IDF & Freshness Ranking',
      desc: 'Combines BM25 / TF-IDF scoring on abstract keywords, a 3.5x boost for title hits, publication date freshness weighting, and GloVe semantic expansion.',
      metric: 'Dual Ranking',
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
    },
    {
      num: '05',
      title: 'Non-Blocking Delta Store',
      desc: 'Newly added or uploaded research papers (.json, .jsonl, .txt, .pdf) are held in an in-memory delta index. Active searches query barrels and delta concurrently without locks.',
      metric: 'Zero Downtime',
      color: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400',
    },
    {
      num: '06',
      title: 'Strict RAM Optimization',
      desc: 'Engineered to operate cleanly below the university project limit of 2 GB total memory footprint on 55,000 arXiv papers.',
      metric: '< 2 GB RAM',
      color: 'from-rose-500/20 to-pink-500/10 border-rose-500/30 text-rose-400',
    },
  ]

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in duration-200">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-white tracking-tight">
          BEACON Algorithmic Architecture
        </h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
          Engineered for CS 250 Data Structures &amp; Algorithms at NUST SEECS. Scalable retrieval across 55,000 arXiv papers.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {specs.map((item) => (
          <div
            key={item.num}
            className={`glass-panel p-5 rounded-2xl border bg-gradient-to-br ${item.color} space-y-3 relative overflow-hidden`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-black opacity-70">
                {item.num}
              </span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-white/10 font-bold">
                {item.metric}
              </span>
            </div>

            <h3 className="font-bold text-white text-sm">
              {item.title}
            </h3>

            <p className="text-xs text-slate-300 leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-sky-400 shrink-0" />
          <span>
            Dataset: arXiv scholarly corpus (55,000 JSONL records, CC0 Public Domain).
          </span>
        </div>
        <span className="font-mono text-indigo-300 font-semibold shrink-0">
          Person C – Product
        </span>
      </div>
    </div>
  )
}
