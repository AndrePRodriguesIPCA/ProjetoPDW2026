
import GameButton from '../components/GameButton.jsx'
import Panel from '../components/Panel.jsx'

function ComoJogar() {
  return (
    <main className="instructions-screen">

      <Panel className="instructions-panel">

        <div className="instructions-heading">
          <p className="game-subtitle">DELTA GLIDE</p>
          <h1>COMO JOGAR</h1>
          <p>Aprende a controlar a tua asa-delta</p>
        </div>

        <section className="instructions-section">
          <h2>Controlos por câmara</h2>

          <div className="control-grid">

            <article className="control-card">

              <div className="art-placeholder">
                Ilustração das mãos
              </div>

              <h3>Mãos — Direção</h3>

              <p>
                Braço esquerdo levantado e direito
                baixado: virar à direita.
              </p>

              <p>
                Braço direito levantado e esquerdo
                baixado: virar à esquerda.
              </p>

            </article>

            <article className="control-card">

              <div className="art-placeholder">
                Ilustração da cabeça
              </div>

              <h3>Cabeça — Altitude</h3>

              <p>
                Inclina a cabeça para cima para subir.
              </p>

              <p>
                Inclina a cabeça para baixo para descer.
              </p>

            </article>

          </div>
        </section>

        <section className="instructions-section">
          <h2>Controlos por teclado</h2>

          <div className="keyboard-controls">

            <div className="key">
                W / ↑ — Subir
            </div>

            <div className="key">
                S / ↓ — Descer
            </div>

            <div className="key">
                A / ← — Esquerda
            </div>

            <div className="key">
                D / → — Direita
            </div>

            <div className="key">
                Enter / Rato — Selecionar
            </div>

            <div className="key">
                Esc — Pausar
            </div>

            </div>

        </section>

        <GameButton to="/" variant="primary">
          VOLTAR AO MENU
        </GameButton>

      </Panel>

    </main>
  )
}

export default ComoJogar
