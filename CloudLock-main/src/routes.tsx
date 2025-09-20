
import { createBrowserRouter } from 'react-router-dom';
import NotFound from './pages/NotFound';
import Index from './pages/Index';
import Dashboard from './pages/Dashboard';
import ImageGenerator from './pages/ImageGenerator';
import StorageTest from './pages/StorageTest';
import S3Storage from './pages/S3Storage';

// Create a layout component directly in routes.tsx to avoid circular dependency
import { Outlet } from 'react-router-dom';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

const AppLayout = () => (
  <>
    <Toaster />
    <Sonner />
    <Outlet />
  </>
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <NotFound />,
    children: [
      {
        index: true,
        element: <Index />
      },
      {
        path: '/dashboard',
        element: <Dashboard />
      },
      {
        path: '/image-generator',
        element: <ImageGenerator />
      },
      {
        path: '/storage-test',
        element: <StorageTest />
      },
      {
        path: '/s3-storage',
        element: <S3Storage />
      }
    ]
  }
]);

export default router;
