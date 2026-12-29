import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ErrorBoundary from "./components/common/ErrorBoundary";
import SiteLayout from "./components/common/SiteLayout";
import Hero from "./components/landing/Hero";
import Features from "./components/landing/Features";
import TemplateStrip from "./components/landing/TemplateStrip";
import Stats from "./components/landing/Stats";
import Testimonial from "./components/landing/Testimonial";
import CallToAction from "./components/landing/CallToAction";

// Route-level code splitting (Phase 10): heavy pages load on demand
// instead of in the initial bundle.
const TemplateCatalog = lazy(() => import("./pages/TemplateCatalog"));
const TemplateDetail = lazy(() => import("./pages/TemplateDetail"));
const TemplatePreview = lazy(() => import("./pages/TemplatePreview"));
const Editor = lazy(() => import("./pages/Editor"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const PublicInvitation = lazy(() => import("./pages/PublicInvitation"));
const Dashboard = lazy(() => import("./pages/Dashboard"));

function LandingPage() {
  return (
    <SiteLayout>
      <Hero />
      <Features />
      <TemplateStrip />
      <Stats />
      <Testimonial />
      <CallToAction />
    </SiteLayout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ErrorBoundary>
        <Suspense
          fallback={
            <main className="mx-auto max-w-xl px-5 py-24 text-center text-stone-500">
              Memuat halaman…
            </main>
          }
        >
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/template" element={<TemplateCatalog />} />
            <Route path="/template/:templateId" element={<TemplateDetail />} />
            <Route path="/pratinjau/:templateId" element={<TemplatePreview />} />
            <Route path="/editor" element={<Editor />} />
            <Route path="/masuk" element={<Login />} />
            <Route path="/daftar" element={<Register />} />
            <Route path="/undangan/:slug" element={<PublicInvitation />} />
            <Route path="/dasbor" element={<Dashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}
