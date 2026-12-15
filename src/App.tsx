import type { ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "@/contexts/LanguageContext";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Hiring from "./pages/Hiring";
import CandidatePrivacy from "./pages/CandidatePrivacy";
import Legal from "./pages/Legal";

const queryClient = new QueryClient();

/** Everything around the routes; shared by the browser entry and the build-time prerender (src/entry-server.tsx). */
export const AppProviders = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <LanguageProvider>
        <Toaster />
        <Sonner />
        {children}
      </LanguageProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

/** The site's pages. A new public page also goes in PAGES of scripts/prerender.mjs, so it is built as HTML. */
export const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Index />} />
    <Route path="/lavora-con-noi" element={<Hiring />} />
    <Route path="/privacy-candidati" element={<CandidatePrivacy />} />
    <Route path="/legal" element={<Legal />} />
    {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <AppProviders>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AppProviders>
);

export default App;
