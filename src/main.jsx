import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {BrowserRouter} from "react-router"
import { GameSettingsProvider } from './context/GameSettingsContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <GameSettingsProvider>
        <App />
      </GameSettingsProvider>
    </BrowserRouter>
  </StrictMode>,
)

