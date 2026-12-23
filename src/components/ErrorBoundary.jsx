import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#101114]">
          <div className="max-w-md w-full rounded-2xl bg-[#1D2025] border border-white/10 p-8 text-center shadow-2xl">
            <h1 className="text-xl font-display font-bold text-white">Something went wrong</h1>
            <p className="mt-2 text-sm text-[#A6A6A6]">{this.state.message}</p>
            <button
              onClick={() => window.location.assign('/')}
              className="mt-6 rounded-xl bg-[#00C853] px-5 py-2.5 text-sm font-bold text-[#101114] hover:bg-[#00E676] transition"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
