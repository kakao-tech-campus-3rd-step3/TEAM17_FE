import { AppRouter } from '@/router/AppRouter';
import { AuthProvider } from '@/contexts/Authprovider';
import ErrorBoundary from '@/components/common/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppRouter />
      </AuthProvider>
    </ErrorBoundary>
  );
}
