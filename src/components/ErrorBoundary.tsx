import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Terjadi kesalahan pada aplikasi.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#EFE6D2] text-[#4A3728] flex items-center justify-center p-6">
          <div className="max-w-xl w-full bg-[#F7F1E3] border border-[#D9CCB4] rounded-2xl p-6 shadow-lg space-y-3">
            <h2 className="font-display text-lg font-bold text-[#D94E41]">
              Gangguan Koneksi atau Sistem
            </h2>
            <p className="text-sm text-[#7A6652] break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-lg bg-[#D94E41] text-white text-sm font-semibold hover:bg-[#C03E32] cursor-pointer"
            >
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
