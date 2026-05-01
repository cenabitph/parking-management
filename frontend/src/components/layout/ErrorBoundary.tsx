import { Component, type ReactNode, type ErrorInfo } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950">
          <div className="bg-white border-2 border-red-500 p-10 max-w-md w-full dark:bg-gray-900">
            <div className="w-12 h-12 bg-red-500 flex items-center justify-center mb-4">
              <span className="text-white font-black text-lg">!</span>
            </div>
            <h1 className="text-xl font-black uppercase text-red-500 mb-2">Application Error</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 font-mono">
              {this.state.error?.message}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="flat-btn-primary text-sm"
            >
              Try Again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
