import { Component } from "react";

/**
 * Catches render/load errors (including failed lazy chunk loads) so a
 * broken chunk shows a recoverable message instead of a blank page.
 * A reload button is offered because React.lazy caches a failed load —
 * retrying in place would just throw the same cached error again.
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("ErrorBoundary:", error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.error) {
      return this.props.children;
    }

    if (this.props.compact) {
      return (
        <div className="px-5 py-16 text-center">
          <p className="text-lg font-semibold text-stone-800">Tidak dapat memuat tampilan</p>
          <p className="mt-2 text-sm leading-6 text-stone-500">
            Ini biasanya karena koneksi terputus atau data lama di peramban.
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pine-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-pine-800"
          >
            Muat ulang
          </button>
        </div>
      );
    }

    return (
      <main className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="text-3xl font-bold">Halaman tidak dapat dimuat</h1>
        <p className="mt-4 leading-7 text-stone-500">
          Ini biasanya terjadi karena koneksi terputus atau peramban masih
          memakai data lama. Silakan muat ulang halaman untuk mencoba lagi.
        </p>
        <button
          type="button"
          onClick={this.handleReload}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-pine-700 px-5 py-3 font-medium text-white transition hover:bg-pine-800"
        >
          Muat ulang
        </button>
      </main>
    );
  }
}
