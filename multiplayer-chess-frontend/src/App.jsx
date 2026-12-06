import { BrowserRouter, Routes, Route } from 'react-router-dom'

import { LandingPage } from './components/Room/LandingPage'
import { GamePage } from './Game/GamePage'

import { WebSocketProvider } from './context/WebSocketContext'
import { AppShell } from './components/UI/AppShell'

export default function App() {

  return (

    <BrowserRouter>

      <WebSocketProvider>

        <AppShell>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          <Route
            path="/game/:roomId"
            element={<GamePage />}
          />
        </Routes>
        </AppShell>

      </WebSocketProvider>

    </BrowserRouter>
  )
}