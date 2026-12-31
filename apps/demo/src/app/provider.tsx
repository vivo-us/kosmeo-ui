import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Centered, Spinner, Toaster } from "@kosmeo-ui/react";
import { MainErrorFallback } from "@/components/errors/main";
import { useState, Suspense, type ReactNode } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { queryConfig } from "@/lib/react-query";
import { useTheme } from "@/hooks/use-theme";

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: queryConfig })
  );
  useTheme();

  return (
    <Suspense
      fallback={
        <Centered>
          <Spinner size="lg" />
        </Centered>
      }
    >
      <ErrorBoundary FallbackComponent={MainErrorFallback}>
        <QueryClientProvider client={queryClient}>
          {children}
          <Toaster />
        </QueryClientProvider>
      </ErrorBoundary>
    </Suspense>
  );
};
