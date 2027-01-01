
import GameButton from '../components/GameButton.jsx'
import Panel from '../components/Panel.jsx'
import { useGameSettings } from '../context/GameSettingsContext.jsx'

function Definicoes() {

    const {
        controlMode,
        setControlMode,
        musicVolume,
        setMusicVolume,
        effectsVolume,
        setEffectsVolume
    } = useGameSettings()

    return (
        <main className="settings-screen">

            <Panel className="settings-panel">

                <div className="settings-heading">
                    <p className="game-subtitle">DELTA GLIDE</p>
                    <h1>DEFINIÇÕES</h1>
                </div>

                <section className="settings-section">

                    <h2>Modo de controlo</h2>

                    <div className="mode-options">

                        <label className={`mode-option ${controlMode === 'camera' ? 'selected' : ''}`}>

                            <input
                                type="radio"
                                name="controlMode"
                                value="camera"
                                checked={controlMode === 'camera'}
                                onChange={() => setControlMode('camera')}
                            />

                            <span>Câmara</span>
                            <p>Controlos corporais</p>

                        </label>

                        <label className={`mode-option ${controlMode === 'keyboard' ? 'selected' : ''}`}>

                            <input
                                type="radio"
                                name="controlMode"
                                value="keyboard"
                                checked={controlMode === 'keyboard'}
                                onChange={() => setControlMode('keyboard')}
                            />

                            <span>Teclado</span>
                            <small>WASD / Setas</small>

                        </label>

                    </div>

                </section>

                <section className="settings-section">

                    <h2>Áudio</h2>

                    <div className="volume-control">

                        <label htmlFor="music-volume">
                            Volume da música
                            <strong>{musicVolume}%</strong>
                        </label>

                        <input
                            id="music-volume"
                            type="range"
                            min="0"
                            max="100"
                            value={musicVolume}
                            onChange={(event) => setMusicVolume(Number(event.target.value))}
                        />

                    </div>

                    <div className="volume-control">

                        <label htmlFor="effects-volume">
                            Volume dos efeitos
                            <strong>{effectsVolume}%</strong>
                        </label>

                        <input
                            id="effects-volume"
                            type="range"
                            min="0"
                            max="100"
                            value={effectsVolume}
                            onChange={(event) => setEffectsVolume(Number(event.target.value))}
                        />

                    </div>

                </section>

                <GameButton to="/" variant="primary">
                    VOLTAR AO MENU
                </GameButton>

            </Panel>

        </main>
    )
}

export default Definicoes
