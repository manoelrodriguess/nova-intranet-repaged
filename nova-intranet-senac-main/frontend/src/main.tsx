import { createRoot } from "react-dom/client";
    import { BrowserRouter } from "react-router-dom";
    import App from "./App.tsx";
    import React from 'react';
    import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
    import { ThemeProvider } from "next-themes@0.4.6";
    import { ErrorBoundary } from './components/ErrorBoundary';
    import "./index.css";
    import "./styles/scrollbar.css";
    import "./styles/globals.css";
    
    const queryClient = new QueryClient();
    
    // Use import.meta.env.BASE_URL as the basename for BrowserRouter
    // In dev mode, BASE_URL is '/'; in production, it's '/nova-intranet/'
    const basename = import.meta.env.BASE_URL.replace(/\/$/, '');
    
    createRoot(document.getElementById("root")!).render(
      <BrowserRouter basename={basename}>
        <ThemeProvider attribute="class" defaultTheme="system">
          <QueryClientProvider client={queryClient}>
            <ErrorBoundary>
              <React.Suspense>
                <App />
              </React.Suspense>
            </ErrorBoundary>
          </QueryClientProvider>
        </ThemeProvider>
      </BrowserRouter>
    );
    