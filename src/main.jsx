import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { ModeProvider } from './context/ModeContext.jsx'
import { TaskProvider } from './context/TaskContext.jsx'
import './index.css'

// ModeProvider is outside because TaskProvider needs to know the current mode.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ModeProvider>
      <TaskProvider>
        <App />
      </TaskProvider>
    </ModeProvider>
  </StrictMode>,
)
