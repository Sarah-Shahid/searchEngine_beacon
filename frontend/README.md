# BEACON – Advanced Search Engine Frontend

> Person C (Product) Deliverable for CS 250: Data Structures and Algorithms, NUST SEECS.

BEACON is a high-performance research search engine designed to index and query over 55,000 arXiv research papers. This package provides the modern React-based user interface, designed for researchers, academics, and students.

## Tech Stack

- **React 19** – Functional components and hooks
- **Vite** – Next-generation frontend tooling and bundler
- **Tailwind CSS v4** – Utility-first CSS design system
- **React Router v7** – Declarative client-side routing
- **Lucide React** – Clean, accessible UI icons
- **Axios** – HTTP client with centralized API adapter

## Directory Structure

```
frontend/
├── public/              # Static assets (favicons, icons)
├── src/
│   ├── assets/          # Project images and SVG assets
│   ├── components/      # Modular, reusable UI components
│   │   ├── common/      # Buttons, inputs, badges, modals, skeletons
│   │   ├── layout/      # Header, Footer, PageContainer
│   │   ├── search/      # Search bar, Autocomplete, ResultCard, Filters
│   │   ├── documents/   # Document viewer, metadata display
│   │   └── upload/      # Manual entry form, file dropzone
│   ├── hooks/           # Custom React hooks (useSearch, useDebounce, etc.)
│   ├── pages/           # Routed page views (Home, Search, Details, Upload)
│   ├── services/        # Centralized API service and mock adapter
│   ├── styles/          # Tailwind and custom theme declarations
│   ├── utils/           # Formatters, text highlighters, helpers
│   ├── App.jsx          # Route declarations and root layout
│   └── main.jsx         # Application entry point
├── .env.example         # Environment variable template
├── package.json         # Project metadata and dependencies
└── vite.config.js       # Vite configuration
```

## Getting Started

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default configuration points to the FastAPI backend at `http://localhost:8000` with mock fallback support enabled.

### 3. Start Development Server
```bash
npm run dev
```
The application will run at `http://localhost:5173`.

### 4. Build for Production
```bash
npm run build
```
The compiled output will be generated in `dist/`.
