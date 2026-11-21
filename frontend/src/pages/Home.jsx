import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Sparkles,
  ArrowRight,
  Database,
  Cpu,
  Layers,
  Zap,
  BookOpen,
  FileText,
  Clock,
  TrendingUp,
} from 'lucide-react'
import Logo from '../components/common/Logo'
import Button from '../components/common/Button'
import Card, { CardContent } from '../components/common/Card'
import Badge, { getCategoryBadgeVariant } from '../components/common/Badge'

export default function Home() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const handleSearchSubmit = (e) => {
    e?.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    navigate(`/search?q=${encodeURIComponent(trimmed)}`)
  }

  const handleExampleClick = (example) => {
    setQuery(example)
    navigate(`/search?q=${encodeURIComponent(example)}`)
  }

  const exampleQueries = [
    'data structures',
    'graph neural networks',
    'quantum error correction',
    'inverted index',
    'reinforcement learning',
    'distributed consensus',
    'convex optimization',
    'transformer attention',
  ]

  const researchCategories = [
    { code: 'cs.DS', label: 'Data Structures & Algorithms' },
    { code: 'cs.AI', label: 'Artificial Intelligence' },
    { code: 'cs.LG', label: 'Machine Learning' },
    { code: 'cs.CV', label: 'Computer Vision' },
    { code: 'stat.ML', label: 'Statistical Learning' },
    { code: 'math.PR', label: 'Probability' },
  ]

  const statistics = [
    {
      label: 'Research Papers',
      value: '55,000+',
      description: 'Indexed arXiv scholarly preprints',
      icon: <FileText className="w-5 h-5 text-indigo-600" />,
    },
    {
      label: 'Index Architecture',
      value: '32 Barrels',
      description: 'Evenly distributed hash-barrel inverted index',
      icon: <Database className="w-5 h-5 text-blue-600" />,
    },
    {
      label: 'Lexicon Autocomplete',
      value: '< 100 ms',
      description: 'In-memory trie with alphabetical prefix ordering',
      icon: <Zap className="w-5 h-5 text-amber-500" />,
    },
    {
      label: 'Ranking Engine',
      value: 'TF-IDF + BM25',
      description: 'Term frequency, title boost & publication freshness',
      icon: <Cpu className="w-5 h-5 text-emerald-600" />,
    },
  ]

  return (
    <div className="flex-1 flex flex-col justify-between">
      {/* Hero Section */}
      <section className="relative px-4 sm:px-6 lg:px-8 pt-16 pb-20 md:pt-24 md:pb-28 overflow-hidden">
        {/* Subtle background decoration */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-gradient-to-b from-blue-50/60 via-indigo-50/30 to-transparent -z-10 blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center space-y-8">
          {/* Beacon Logo Badge */}
          <div className="flex justify-center">
            <Logo size="lg" showBadge={true} linkTo={null} />
          </div>

          {/* Headings */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
              Discover Research. <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-950 via-indigo-700 to-sky-600">
                Explore Knowledge.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              High-performance academic retrieval engine indexing over 55,000 arXiv publications across Computer Science, Mathematics, and Statistics.
            </p>
          </div>

          {/* Main Search Bar Form */}
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-3xl mx-auto relative mt-8"
          >
            <div className="relative flex items-center bg-white rounded-2xl border border-slate-300 shadow-sm hover:border-slate-400 focus-within:border-indigo-600 focus-within:ring-4 focus-within:ring-indigo-100/70 transition-all p-2 gap-2">
              <div className="pl-3 text-slate-400 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-indigo-600" />
              </div>

              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search research papers, algorithms, authors, or categories (e.g. data structures)..."
                className="flex-1 bg-transparent border-none text-slate-900 placeholder:text-slate-400 text-sm sm:text-base focus:outline-none py-2 px-1"
                autoFocus
              />

              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-xs text-slate-400 hover:text-slate-600 px-2 py-1 rounded"
                >
                  Clear
                </button>
              )}

              <Button
                type="submit"
                variant="primary"
                size="md"
                endIcon={<ArrowRight className="w-4 h-4" />}
                className="shrink-0"
              >
                Search Papers
              </Button>
            </div>
          </form>

          {/* Example Research Queries */}
          <div className="pt-2 text-center space-y-2.5">
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Example Queries</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 max-w-2xl mx-auto">
              {exampleQueries.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => handleExampleClick(example)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/50 shadow-2xs transition-all cursor-pointer font-medium"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {/* Research Categories Pills */}
          <div className="pt-4 border-t border-slate-200/60 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-slate-400 font-medium mr-1">Top Disciplines:</span>
            {researchCategories.map((cat) => (
              <Badge
                key={cat.code}
                variant={getCategoryBadgeVariant(cat.code)}
                size="sm"
                onClick={() => handleExampleClick(cat.code)}
                className="cursor-pointer"
              >
                <span className="font-mono font-bold">{cat.code}</span>
                <span className="text-slate-500 font-normal ml-1">({cat.label})</span>
              </Badge>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="bg-white border-y border-slate-200 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-widest">
              Corpus &amp; Performance Metrics
            </h2>
            <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
              Engineered for Speed, Precision, and Scale
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {statistics.map((stat, idx) => (
              <Card key={idx} variant="default" className="border-slate-200/80">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {stat.label}
                    </span>
                    <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                      {stat.icon}
                    </div>
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    {stat.value}
                  </div>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    {stat.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* DSA Engineering Architectural Highlights */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">
            CS 250 DSA Project Specification
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 tracking-tight">
            How BEACON Works Behind the Scenes
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Classical inverted-index algorithmic principles designed for rapid query resolution under a 2 GB memory ceiling.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="flat" className="p-6 space-y-3 bg-white">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
              1
            </div>
            <h3 className="font-bold text-slate-900 text-base">32-Barrel Inverted Index</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Postings are hashed by <code className="text-indigo-700 bg-indigo-50 px-1 py-0.5 rounded">wordID % 32</code> into segregated barrel files. Exact byte offsets in <code className="text-indigo-700 bg-indigo-50 px-1 py-0.5 rounded">barrel_dir.tsv</code> enable <code className="text-indigo-700 bg-indigo-50 px-1 py-0.5 rounded">seek()</code> lookups without reading entire barrels into memory.
            </p>
          </Card>

          <Card variant="flat" className="p-6 space-y-3 bg-white">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center font-bold">
              2
            </div>
            <h3 className="font-bold text-slate-900 text-base">Trie Lexical Prefixing</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Lexicon vocabulary is loaded into an optimized Prefix Trie at engine initialization. Autocomplete delivers instant completions in &lt;100 ms as the researcher types, sorted by term frequency.
            </p>
          </Card>

          <Card variant="flat" className="p-6 space-y-3 bg-white">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
              3
            </div>
            <h3 className="font-bold text-slate-900 text-base">Non-blocking Delta Index</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              New documents and uploaded batches (.json, .jsonl, .txt) append to <code className="text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded">docs.jsonl</code> and update an in-memory delta index, keeping concurrent queries fast without lock contention.
            </p>
          </Card>
        </div>
      </section>
    </div>
  )
}
