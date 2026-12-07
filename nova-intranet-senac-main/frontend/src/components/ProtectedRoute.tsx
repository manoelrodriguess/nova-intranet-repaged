import { ReactNode } from 'react';

interface ProtectedRouteProps {
  isLoggedIn: boolean | null;
  children: ReactNode;
}

/**
 * ProtectedRoute delays rendering of protected content until the auth state
 * is resolved.  When loading is true we display the same spinner the root
 * app uses; if the user is definitively unauthenticated we render nothing
 * (the parent router will redirect).  Otherwise we show the children.
 */
export function ProtectedRoute({ isLoggedIn, children }: ProtectedRouteProps) {
  if (isLoggedIn === null) {
    return (
      <div className="min-h-screen bg-app flex items-center justify-center">
        <div className="text-sm text-muted-foreground">Carregando...</div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return null;
  }

  return <>{children}</>;
}
