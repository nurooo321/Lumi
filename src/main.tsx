
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.tsx'
import { AuthProvider } from './auth/AuthContext'
import { PlannerProvider } from './store/PlannerContext.tsx'
import { applyTheme, getStoredTheme } from './lib/theme'
import { registerServiceWorker } from './lib/notifications'
import './index.css'

applyTheme(getStoredTheme())
registerServiceWorker()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <AuthProvider>
        <PlannerProvider>
          <App />
        </PlannerProvider>
      </AuthProvider>
    </HashRouter>
  </StrictMode>,
)
