import { Routes, Route } from 'react-router'

import Inicio from './pages/Inicio.jsx'
import ComoJogar from './pages/ComoJogar.jsx'
import Definicoes from './pages/Definicoes.jsx'
import Jogo from './pages/Jogo.jsx'
import Treino from './pages/Treino.jsx'
import Ranking from './pages/Ranking.jsx'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/como-jogar" element={<ComoJogar />} />
      <Route path="/definicoes" element={<Definicoes />} />
      <Route path="/jogo" element={<Jogo />} />
      <Route path="/treino" element={<Treino />} />
      <Route path="/ranking" element={<Ranking />} />

      <Route
        path="*"
        element={<h1>Página não encontrada</h1>}
      />
    </Routes>
  )
}

export default App
