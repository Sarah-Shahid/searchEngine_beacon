import React, { Suspense, lazy } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ToastProvider } from './components/common/Toast'
import Layout from './components/layout/Layout'
import { LoadingSpinner } from './components/common/Skeleton'

// Route lazy loading for performance optimization
const Home = lazy(() => import('./pages/Home'))
const SearchResults = lazy(() => import('./pages/SearchResults'))
const DocumentDetails = lazy(() => import('./pages/DocumentDetails'))
const AddDocument = lazy(() => import('./pages/AddDocument'))
const NotFound = lazy(() => import('./pages/NotFound'))

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Layout>
          <Suspense fallback={<LoadingSpinner size="lg" text="Loading BEACON..." />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/search" element={<SearchResults />} />
              <Route path="/documents/:doc_id" element={<DocumentDetails />} />
              <Route path="/add" element={<AddDocument />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </ToastProvider>
  )
}
