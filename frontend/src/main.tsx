//import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import App from './App'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ToastContainer } from 'react-toastify';
import 'antd/dist/reset.css';
import './index.css'
const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <App />
    <ToastContainer />
</QueryClientProvider>
)
