
import GameButton from '../components/GameButton.jsx'
import Panel from '../components/Panel.jsx'
import { useGameSettings } from '../context/GameSettingsContext.jsx'

function Inicio() {
  const { controlMode } = useGameSettings()

  return (
    <main className="home-screen">

      <Panel className="home-panel">

        <div className="game-logo">
          <p className="game-subtitle">
            EXPERIÊNCIA DE ASA DELTA
          </p>

          <h1>DELTA GLIDE</h1>

          <p className="game-tagline">
            Voa numa asa delta influenciada pelas condições meteorológicas reais.

          </p>
        </div>

        <nav className="main-menu" aria-label="Menu principal">

          <GameButton to="/jogo" variant="primary">
            JOGAR
          </GameButton>

          <GameButton to="/treino">
            TREINAR
          </GameButton>

          <GameButton to="/como-jogar">
            INSTRUÇÕES
          </GameButton>

          <GameButton to="/ranking">
            RANKING
          </GameButton>

          <GameButton to="/definicoes">
            DEFINIÇÕES
          </GameButton>

        </nav>

        <p className="control-info">
          Modo de controlo: {controlMode === 'camera' ? 'Câmara' : 'Teclado'}
        </p>

      </Panel>

    </main>
  )
}

export default Inicio

