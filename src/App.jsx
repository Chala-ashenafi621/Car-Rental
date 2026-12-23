import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './context/AuthContext';
import { CompareProvider } from './context/CompareContext';
import AppRouter from './routes/AppRouter';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <CompareProvider>
          <AppRouter />
        </CompareProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
