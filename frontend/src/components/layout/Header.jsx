import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, PlusCircle, Search, Layers, Radio } from 'lucide-react'
import Logo from '../common/Logo'
import Button from '../common/Button'
import { GithubIcon } from '../common/Icons'
import { checkApiHealth } from '../../services/api'

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [apiConnected, setApiConnected] = useState(false)
  const location = useLocation()

  useEffect(() => {
    checkApiHealth().then((isHealthy) => {
      setApiConnected(isHealthy)
    })
  }, [])

  const navLinks = [
    { label: 'Search', path: '/', icon: <Search className="w-4 h-4" /> },
    { label: 'Add Document', path: '/add', icon: <PlusCircle className="w-4 h-4" /> },
  ]

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/' || location.pathname === '/search'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Logo size="md" showBadge={true} />

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((item) => {
            const active = isActive(item.path)
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-slate-100 text-blue-950 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            )
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden sm:flex items-center gap-3">
          {/* Live Backend Connection Indicator */}
          <div
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-mono transition-colors ${
              apiConnected
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-indigo-50 border-indigo-200 text-indigo-800'
            }`}
            title={apiConnected ? 'FastAPI Backend Online' : 'FastAPI Offline - Operating on In-Memory Fallback Adapter'}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                apiConnected ? 'bg-emerald-500 animate-pulse' : 'bg-indigo-500'
              }`}
            />
            <span>{apiConnected ? 'FastAPI Online' : 'Dataset Ready'}</span>
          </div>

          <Button
            variant="outline"
            size="sm"
            href="https://github.com/Sarah-Shahid/searchEngine_beacon"
            startIcon={<GithubIcon className="w-4 h-4" />}
          >
            GitHub
          </Button>

          <Button
            variant="primary"
            size="sm"
            to="/add"
            startIcon={<PlusCircle className="w-4 h-4" />}
          >
            Add Paper
          </Button>
        </div>

        {/* Mobile menu toggle */}
        <div className="flex sm:hidden items-center">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2 shadow-lg animate-in slide-in-from-top-2">
          {navLinks.map((item) => {
            const active = isActive(item.path)
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active
                    ? 'bg-slate-100 text-blue-950 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            )
          })}

          <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
            <Button
              variant="outline"
              size="sm"
              href="https://github.com/Sarah-Shahid/searchEngine_beacon"
              startIcon={<GithubIcon className="w-4 h-4" />}
              className="w-full justify-start"
            >
              GitHub Repository
            </Button>
            <Button
              variant="primary"
              size="sm"
              to="/add"
              onClick={() => setMobileMenuOpen(false)}
              startIcon={<PlusCircle className="w-4 h-4" />}
              className="w-full"
            >
              Add Paper
            </Button>
          </div>
        </div>
      )}
    </header>
  )
}
