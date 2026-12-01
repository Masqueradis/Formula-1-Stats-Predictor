import { Component } from 'react'

// Показывает ошибку рендеринга внутри React SPA, не ломая весь интерфейс.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
          <div className="max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <p className="text-5xl font-black text-red-600">500</p>
            <h1 className="mt-3 text-xl font-bold text-slate-900">Ошибка отображения страницы</h1>
            <p className="mt-2 text-sm text-slate-500">
              Причина: {this.state.error.message || 'неизвестная ошибка'}. Обновите страницу или вернитесь позже.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
            >
              Обновить страницу
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
