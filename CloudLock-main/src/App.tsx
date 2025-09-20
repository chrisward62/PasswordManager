
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { PasswordProvider } from "@/contexts/PasswordContext";
import { RealtimeProvider } from "@/contexts/RealtimeContext";
import { router } from "./routes";
import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import ImageGenerator from "./pages/ImageGenerator";
import StorageTest from "./pages/StorageTest";
import S3Storage from "./pages/S3Storage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <RealtimeProvider>
          <PasswordProvider>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/image-generator" element={<ImageGenerator />} />
              <Route path="/storage-test" element={<StorageTest />} />
              <Route path="/s3-storage" element={<S3Storage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </PasswordProvider>
        </RealtimeProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
