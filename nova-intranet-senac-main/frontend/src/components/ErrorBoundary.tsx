import React from 'react';

export class ErrorBoundary extends React.Component<any, { hasError: boolean }> {
  constructor(props:any) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error:any, info:any) {
    // Could send to Sentry here
    console.error('ErrorBoundary caught', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8">
          <h2 className="text-xl font-bold">Ocorreu um erro</h2>
          <p>Atualize a página ou contate o administrador.</p>
        </div>
      );
    }
    return this.props.children;
  }
}
