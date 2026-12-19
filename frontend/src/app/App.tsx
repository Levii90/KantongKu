import { MotionConfig } from 'framer-motion';
import { RouterProvider } from 'react-router-dom';
import { AuthProvider } from '../features/auth/hooks/useAuth';
import { ToastProvider } from '../shared/components/Toast';
import { ThemeProvider } from '../shared/hooks/useTheme';
import { router } from './router';

export function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AuthProvider>
            <RouterProvider router={router} />
          </AuthProvider>
        </ToastProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
