import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '../features/auth/hooks/useAuth';
import { ToastProvider } from '../shared/components/Toast';
import { router } from './router';

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
