
import { useState } from 'react'
import GameButton from '../components/GameButton.jsx'
import Panel from '../components/Panel.jsx'
import { useGameSettings } from '../context/GameSettingsContext.jsx'

function Jogo() {
  const [estadoJogo, setEstadoJogo] = useState('preparacao')

  const { controlMode } = useGameSettings()

  const modoTexto = controlMode === 'camera' ? 'Câmara' : 'Teclado'

  // ECRÃ DE PREPARAÇÃO
  if (estadoJogo === 'preparacao') {
    return (
      <main className="game-flow-screen">
        <Panel className="game-flow-panel">
          <p>DELTA GLIDE</p>

          <h1>Preparar voo</h1>

          <p>
            Estás prestes a iniciar uma nova experiência de voo.
          </p>

          <p>
            Modo de controlo: <strong>{modoTexto}</strong>
          </p>

          <p className="game-flow-note">
            Nesta etapa estamos apenas a testar a estrutura do jogo.
            A preparação da câmara será integrada posteriormente.
          </p>

          <div className="game-flow-actions">
            <button
              className="game-flow-button game-flow-button--primary"
              onClick={() => setEstadoJogo('em-jogo')}
            >
              Iniciar voo
            </button>

            <GameButton to="/" variant="secondary">
              Voltar ao menu
            </GameButton>
          </div>
        </Panel>
      </main>
    )
  }

  // ECRÃ DE JOGO
  if (estadoJogo === 'em-jogo') {
    return (
      <main className="game-flow-screen">
        <div className="game-flow-content">

          <div className="game-flow-hud">
            <div className="game-flow-hud-item">
              <span>PONTUAÇÃO</span>
              <strong>0</strong>
            </div>

            <div className="game-flow-hud-item">
              <span>TEMPO</span>
              <strong>00:00</strong>
            </div>

            <div className="game-flow-hud-item">
              <span>CONTROLOS</span>
              <strong>{modoTexto}</strong>
            </div>
          </div>

          <div className="game-flow-scene">
            <h2>Cenário de voo</h2>

            <p>
              Aqui será apresentado o mundo do Delta Glide.
            </p>
          </div>

          <div className="game-flow-actions">
            <button
              className="game-flow-button game-flow-button--primary"
              onClick={() => setEstadoJogo('pausa')}
            >
              Pausar
            </button>

            <button
              className="game-flow-button game-flow-button--secondary"
              onClick={() => setEstadoJogo('fim')}
            >
              Terminar demonstração
            </button>
          </div>

        </div>
      </main>
    )
  }

  // ECRÃ DE PAUSA
  if (estadoJogo === 'pausa') {
    return (
      <main className="game-flow-screen">
        <Panel className="game-flow-panel">
          <h1>Jogo pausado</h1>

          <p>O teu voo está temporariamente suspenso.</p>

          <div className="game-flow-actions">
            <button
              className="game-flow-button game-flow-button--primary"
              onClick={() => setEstadoJogo('em-jogo')}
            >
              Retomar voo
            </button>

            <button
              className="game-flow-button game-flow-button--secondary"
              onClick={() => setEstadoJogo('fim')}
            >
              Terminar voo
            </button>
          </div>
        </Panel>
      </main>
    )
  }

  // ECRÃ FINAL
  if (estadoJogo === 'fim') {
    return (
      <main className="game-flow-screen">
        <Panel className="game-flow-panel">
          <p>DELTA GLIDE</p>

          <h1>Voo terminado</h1>

          <p>Pontuação final: 0</p>

          <div className="game-flow-actions">
            <button
              className="game-flow-button game-flow-button--primary"
              onClick={() => setEstadoJogo('preparacao')}
            >
              Jogar novamente
            </button>

            <GameButton to="/" variant="secondary">
              Voltar ao menu
            </GameButton>
          </div>
        </Panel>
      </main>
    )
  }
}

export default Jogo
