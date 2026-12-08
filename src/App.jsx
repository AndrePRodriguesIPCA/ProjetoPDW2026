import { Link, Route, Routes } from "react-router"
import Inicio from "./pages/Inicio"
import Jogo from "./pages/Jogo"
import Ranking from "./pages/Ranking"
import Definicoes from "./pages/Definicoes"
import ComoJogar from "./pages/ComoJogar"

export default function App() {
  return (
    <>
      <header>
        <h1>Delta Glide</h1>

        <nav>
          <Link to="/">Início</Link>
          <Link to="/jogo">Jogo</Link>
          <Link to="/ranking">Ranking</Link>
          <Link to="/definicoes">Definições</Link>
          <Link to="/como-jogar">Como Jogar</Link>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/jogo" element={<Jogo />} />
          <Route path="/ranking" element={<Ranking />} />
          <Route path="/definicoes" element={<Definicoes />} />
          <Route path="/como-jogar" element={<ComoJogar />} />
          <Route path="*" element={<h1>404 - Página não encontrada</h1>} />
        </Routes>
      </main>
    </>
  );
}