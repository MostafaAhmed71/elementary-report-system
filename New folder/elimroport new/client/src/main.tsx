import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

const apiKey = import.meta.env.VITE_FIREBASE_API_KEY
const hasFirebaseConfig = typeof apiKey === 'string' && apiKey.trim().length > 0

function Root() {
  if (!hasFirebaseConfig) {
    const SetupMessage = React.lazy(() => import('./SetupMessage'))
    return (
      <React.Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center' }}>جاري التحميل...</div>}>
        <SetupMessage />
      </React.Suspense>
    )
  }
  const App = React.lazy(() => import('./App'))
  return (
    <React.Suspense fallback={<div style={{ padding: '2rem', textAlign: 'center' }}>جاري التحميل...</div>}>
      <App />
    </React.Suspense>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>
)
