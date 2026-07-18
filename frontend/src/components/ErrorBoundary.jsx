import { Component } from 'react';

/**
 * Error Boundary pour capturer les erreurs React et afficher un fallback
 * Améliore l'expérience utilisateur en cas d'erreur inattendue
 */
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    // Log l'erreur pour le debugging (en production, envoyer à un service de logging)
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
          <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center">
              <h1 className="text-6xl font-bold text-bma-dark mb-4">Oops!</h1>
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                Une erreur s'est produite
              </h2>
              <p className="text-gray-600 mb-8">
                Nous sommes désolés, quelque chose s'est mal passé. Veuillez réessayer.
              </p>
              <button
                onClick={() => window.location.href = '/'}
                className="btn-primary px-6 py-3"
              >
                Retour à l'accueil
              </button>
              {import.meta.env.DEV && (
                <details className="mt-8 text-left">
                  <summary className="cursor-pointer text-sm text-gray-500 mb-2">
                    Détails de l'erreur (dev only)
                  </summary>
                  <pre className="bg-gray-100 p-4 rounded-lg text-xs overflow-auto">
                    {this.state.error?.toString()}
                    {this.state.errorInfo?.componentStack}
                  </pre>
                </details>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
