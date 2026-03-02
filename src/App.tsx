import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function AppErrorFallback({ err, resetErr }: { err: Error; resetErr: () => void }) {
  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',backgroundColor:'#000',color:'#fff',fontFamily:'Arial, sans-serif',padding:'20px'}}>
      <div style={{maxWidth:'400px',padding:'30px',backgroundColor:'#1a1a2e',borderRadius:'12px',border:'2px solid #ff4444',textAlign:'center'}}>
        <h1 style={{color:'#ff4444',fontSize:'18px',marginBottom:'16px'}}>Application Error</h1>
        <p style={{color:'#888',fontSize:'14px',marginBottom:'20px'}}>{err.message || 'An unexpected error occurred'}</p>
        <button onClick={resetErr} style={{padding:'10px 20px',backgroundColor:'#00ffff',border:'none',borderRadius:'6px',color:'#000',fontSize:'14px',cursor:'pointer'}}>Reload Application</button>
      </div>
    </div>
  );
}

function AppLoading() {
  return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',backgroundColor:'#000'}}>
      <div style={{width:'40px',height:'40px',border:'3px solid #333',borderTopColor:'#00ffff',borderRadius:'50%',animation:'spin 1s linear infinite'}} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

const App = () => {
  const [hasError, setHasError] = useState(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      console.error('Global error:', event.error);
      setErr(event.error || new Error('Unknown error'));
      setHasError(true);
    };
    const onReject = (event: PromiseRejectionEvent) => {
      console.error('Unhandled rejection:', event.reason);
      setErr(event.reason || new Error('Unknown error'));
      setHasError(true);
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onReject);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onReject);
    };
  }, []);

  if (hasError) {
    return <AppErrorFallback err={err || new Error('Unknown error')} resetErr={() => window.location.reload()} />;
  }

  return (
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <AuthProvider>
            <Routes>
              <Route path="/auth" element={<Auth />} />
              <Route path="/" element={<ProtectedRoute><Index /></ProtectedRoute>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </BrowserRouter>
  );
};

export default App;
