import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './i18n'
import RootWrapper from './RootWrapper.jsx'

class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('React Error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            color: '#fff',
            background: '#0f172a',
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            fontFamily: 'system-ui',
          }}
        >
          <div style={{ textAlign: 'center', maxWidth: 760 }}>
            <h1 style={{ color: '#ef4444', marginBottom: '1rem' }}>Runtime error in App</h1>
            <p style={{ marginBottom: '1rem' }}>
              Check DevTools Console for the full stack trace.
            </p>
            <pre style={{ whiteSpace: 'pre-wrap', textAlign: 'left' }}>
              {String(this.state.error)}
            </pre>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppErrorBoundary>
      <BrowserRouter>
        <RootWrapper />
      </BrowserRouter>
    </AppErrorBoundary>
  </StrictMode>,
)
