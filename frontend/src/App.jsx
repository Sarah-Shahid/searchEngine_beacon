import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ToastProvider } from './components/common/Toast'
import Layout from './components/layout/Layout'
import Home from './pages/Home'
import SearchResults from './pages/SearchResults'
import DocumentDetails from './pages/DocumentDetails'
import AddDocument from './pages/AddDocument'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<SearchResults />} />
            <Route path="/documents/:doc_id" element={<DocumentDetails />} />
            <Route path="/add" element={<AddDocument />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </ToastProvider>
  )
}
