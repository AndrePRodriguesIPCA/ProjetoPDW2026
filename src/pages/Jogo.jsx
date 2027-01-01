
import { useState, useEffect, useRef } from 'react'
import GameButton from '../components/GameButton.jsx'
import Panel from '../components/Panel.jsx'
import { useGameSettings } from '../context/GameSettingsContext.jsx'
import { getRandomFlightLocation } from '../data/flightLocations.js'
import { getWeather } from '../services/weatherService.js'

//fase de jogo correspondente ao tempo decorrido
function getFlightPhase(elapsedTime) {
  if (elapsedTime < 30) {
    return {
      name: 'Descolagem',
      allowLateral: false
    }
  }

  if (elapsedTime < 120) {
    return {
      name: 'Voo normal 1',
      allowLateral: true
    }
  }

  if (elapsedTime < 180) {
    return {
      name: 'Desfiladeiro',
      allowLateral: false
    }
  }

  if (elapsedTime < 270) {
    return {
      name: 'Voo normal 2',
      allowLateral: true
    }
  }

  return {
    name: 'Aterragem',
    allowLateral: false
  }
}


function Jogo() {
  // ESTADO DOS ECRÃS
  const [estadoJogo, setEstadoJogo] = useState('preparacao')

  // LOCALIZAÇÃO E METEOROLOGIA
  const [location, setLocation] = useState(null)
  const [weather, setWeather] = useState(null)

  const [loadingLocation, setLoadingLocation] = useState(true)
  const [loadingWeather, setLoadingWeather] = useState(false)

  const [locationRequest, setLocationRequest] = useState(0)

  // ESTADO DO VOO
  const [remainingTime, setRemainingTime] = useState(300)
  const [score, setScore] = useState(0)

  const [direction, setDirection] = useState(0)
  const [altitude, setAltitude] = useState(0)

  //quais as teclas que estão pressionadas.
  const pressedKeys = useRef({})

  const { controlMode } = useGameSettings()

  const elapsedTime = 300 - remainingTime
  const currentPhase = getFlightPhase(elapsedTime)

  const minutes = Math.floor(remainingTime / 60)
    .toString()
    .padStart(2, '0')

  const seconds = (remainingTime % 60)
    .toString()
    .padStart(2, '0')

  const formattedTime = `${minutes}:${seconds}`

  const directionText =
    direction < -4 ? 'Esquerda' :
    direction > 4 ? 'Direita' :
    'Centro'

  const altitudeText =
    altitude > 4 ? 'A subir' :
    altitude < -4 ? 'A descer' :
    'Estável'


  // 1. OBTER UMA LOCALIZAÇÃO ALEATÓRIA
  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadLocation() {
      setLoadingLocation(true)

      try {
        const result = await getRandomFlightLocation(
          controller.signal
        )

        if (active) {
          setLocation(result)
        }

      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error)
        }

      } finally {
        if (active) {
          setLoadingLocation(false)
        }
      }
    }

    loadLocation()

    return () => {
      active = false
      controller.abort()
    }

  }, [locationRequest])


  // 2. OBTER A METEOROLOGIA
  useEffect(() => {
    if (!location) {
      return
    }

    const controller = new AbortController()
    let active = true

    async function loadWeather() {
      setLoadingWeather(true)
      setWeather(null)

      try {
        const result = await getWeather(
          location.latitude,
          location.longitude,
          controller.signal
        )

        if (active) {
          setWeather(result)
        }

      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(error)
        }

      } finally {
        if (active) {
          setLoadingWeather(false)
        }
      }
    }

    loadWeather()

    return () => {
      active = false
      controller.abort()
    }

  }, [location])


  // 3. CONTROLAR O TECLADO E A PAUSA
  useEffect(() => {
    function handleKeyDown(event) {
      const key = event.key.toLowerCase()

      // ESC pausa ou retoma o jogo
      if (key === 'escape') {
        event.preventDefault()

        if (estadoJogo === 'em-jogo') {
          setEstadoJogo('pausa')
        } else if (estadoJogo === 'pausa') {
          setEstadoJogo('em-jogo')
        }

        return
      }

      const controlKeys = [
        'w', 'a', 's', 'd',
        'arrowup', 'arrowdown',
        'arrowleft', 'arrowright'
      ]

      if (controlKeys.includes(key)) {
        event.preventDefault()

        if (controlMode === 'keyboard') {
          pressedKeys.current[key] = true
        }
      }
    }

    function handleKeyUp(event) {
      const key = event.key.toLowerCase()
      pressedKeys.current[key] = false
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)

      pressedKeys.current = {}
    }

  }, [estadoJogo, controlMode])


  // 4. TEMPORIZADOR DA PARTIDA
  useEffect(() => {
    if (estadoJogo !== 'em-jogo') {
      return
    }

    const timerId = setInterval(() => {
      setRemainingTime((previousTime) => {
        return Math.max(previousTime - 1, 0)
      })
    }, 1000)

    return () => {
      clearInterval(timerId)
    }

  }, [estadoJogo])


  // 5. TERMINAR QUANDO OS CINCO MINUTOS ACABAREM
  useEffect(() => {
    if (estadoJogo === 'em-jogo' && remainingTime === 0) {
      setEstadoJogo('fim')
    }
  }, [estadoJogo, remainingTime])


  // 6. MOVIMENTO DO PLANADOR
  useEffect(() => {
    if (
      estadoJogo !== 'em-jogo' ||
      controlMode !== 'keyboard'
    ) {
      return
    }

    const movementId = setInterval(() => {
      const keys = pressedKeys.current

      const up = keys.w || keys.arrowup
      const down = keys.s || keys.arrowdown

      const left = keys.a || keys.arrowleft
      const right = keys.d || keys.arrowright

      // MOVIMENTO VERTICAL
      if (up && !down) {
        setAltitude((previous) => Math.min(previous + 1.2, 50))
      } else if (down && !up) {
        setAltitude((previous) => Math.max(previous - 1.2, -50))
      } else {
        setAltitude((previous) => {
          return Math.abs(previous) < 0.2 ? 0 : previous * 0.94
        })
      }

      // MOVIMENTO LATERAL
      if (currentPhase.allowLateral) {
        if (left && !right) {
          setDirection((previous) => Math.max(previous - 1.2, -50))
        } else if (right && !left) {
          setDirection((previous) => Math.min(previous + 1.2, 50))
        } else {
          setDirection((previous) => {
            return Math.abs(previous) < 0.2 ? 0 : previous * 0.94
          })
        }
      } else {
        //Nas fases sem movimento lateral, o planador regressa ao centro.
        setDirection((previous) => {
          return Math.abs(previous) < 0.2 ? 0 : previous * 0.90
        })
      }

    }, 50)

    return () => {
      clearInterval(movementId)
    }

  }, [estadoJogo, controlMode, currentPhase.allowLateral])


  // 7. COMEÇAR O VOO
  function startFlight() {
    setRemainingTime(300)
    setScore(0)

    setDirection(0)
    setAltitude(0)

    pressedKeys.current = {}

    setEstadoJogo('em-jogo')
  }


  // 8. PREPARAR UMA NOVA PARTIDA
  function restartFlight() {
    setEstadoJogo('preparacao')

    setLocation(null)
    setWeather(null)

    setRemainingTime(300)
    setScore(0)

    setDirection(0)
    setAltitude(0)

    setLoadingLocation(true)
    setLoadingWeather(false)

    setLocationRequest((previous) => previous + 1)
  }


  
  // ECRÃ DE PREPARAÇÃO
  if (estadoJogo === 'preparacao') {
    return (
      <main className="game-flow-screen">
        <Panel className="game-flow-panel">

          <p>DELTA GLIDE</p>
          <h1>Preparar voo</h1>

          <p>
            Modo de controlo: <strong>{controlMode === 'keyboard' ? 'Teclado' : 'Câmara (a integrar)'}</strong>
          </p>

          {loadingLocation && (
            <p>A escolher uma localização aleatória...</p>
          )}

          {!loadingLocation && location && (
            <>
              <h2>{location.name}</h2>

              {location.source === 'fallback' ? (
                <p className="weather-warning">
                  A utilizar uma localização de reserva.
                </p>
              ) : (
                <p className="weather-success">
                  Localização aleatória obtida da GeoHub.
                </p>
              )}
            </>
          )}

          {loadingWeather && (
            <p>A obter condições meteorológicas...</p>
          )}

          {!loadingWeather && weather && (
            <>
              {weather.source === 'fallback' ? (
                <p className="weather-warning">
                  Dados de reserva — ficheiro local.
                </p>
              ) : (
                <p className="weather-success">
                  Dados atuais — Open-Meteo.
                </p>
              )}

              <div className="game-weather-grid">

                <div>
                  <span>Temperatura</span>
                  <strong>{weather.temperature.toFixed(1)} °C</strong>
                </div>

                <div>
                  <span>Vento</span>
                  <strong>{weather.windSpeed.toFixed(1)} km/h</strong>
                </div>

                <div>
                  <span>Rajadas</span>
                  <strong>{weather.windGusts.toFixed(1)} km/h</strong>
                </div>

                <div>
                  <span>Visibilidade</span>
                  <strong>
                    {(weather.visibility / 1000).toFixed(1)} km
                  </strong>
                </div>

                <div>
                  <span>Precipitação</span>
                  <strong>{weather.precipitation.toFixed(1)} mm</strong>
                </div>

                <div>
                  <span>Radiação solar</span>
                  <strong>
                    {weather.shortwaveRadiation.toFixed(0)} W/m²
                  </strong>
                </div>

              </div>
            </>
          )}

          <div className="game-flow-actions">

            <button
              className="game-flow-button game-flow-button--primary"
              disabled={
                loadingLocation ||
                loadingWeather ||
                !location ||
                !weather ||
                controlMode !== 'keyboard'
              }
              onClick={startFlight}
            >
              Iniciar voo
            </button>

            <GameButton to="/" variant="secondary">
              Voltar ao menu
            </GameButton>

          </div>

          {controlMode !== 'keyboard' && (
            <p className="game-flow-note">
              Seleciona o modo Teclado nas definições.
              Os controlos da câmara serão integrados mais tarde.
            </p>
          )}

        </Panel>
      </main>
    )
  }


  // ECRÃ DE JOGO
  if (estadoJogo === 'em-jogo') {
    const worldStyle = {
      transform: `
        translate(${-direction * 0.6}px, ${altitude * 0.25}px)
        rotate(${-direction * 0.1}deg)
      `
    }

    return (
      <main className="game-flow-screen">
        <div className="game-flow-content">

          <div className="game-flow-hud">

            <div className="game-flow-hud-item">
              <span>PONTUAÇÃO</span>
              <strong>{score}</strong>
            </div>

            <div className="game-flow-hud-item">
              <span>TEMPO</span>
              <strong>{formattedTime}</strong>
            </div>

            <div className="game-flow-hud-item">
              <span>FASE</span>
              <strong>{currentPhase.name}</strong>
            </div>

            <div className="game-flow-hud-item">
              <span>VENTO</span>
              <strong>{weather.windSpeed.toFixed(1)} km/h</strong>
            </div>

          </div>

          <div className="game-flow-scene flight-scene">

            <div
              className="flight-world"
              style={worldStyle}
            >
              <div className="flight-sun"></div>
              <div className="flight-ground"></div>
            </div>

            <div className="flight-scene-label">
              <h2>{currentPhase.name}</h2>

              <p>{location.name}</p>

              <p>Direção: {directionText}</p>
              <p>Altitude: {altitudeText}</p>
            </div>

          </div>

          <p className="flight-controls-help">
            W / ↑ Subir · S / ↓ Descer · A / ← Esquerda · D / → Direita · Esc Pausar
          </p>

          {!currentPhase.allowLateral && (
            <p className="game-flow-note">
              Nesta fase só podes controlar a altitude.
            </p>
          )}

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

          <h1>Voo pausado</h1>

          <p>Tempo restante: {formattedTime}</p>
          <p>Fase: {currentPhase.name}</p>

          <p>Carrega em Esc ou utiliza o botão para retomar.</p>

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

          <p>Pontuação final: {score}</p>

          <p>Localização: {location?.name}</p>

          <div className="game-flow-actions">

            <button
              className="game-flow-button game-flow-button--primary"
              onClick={restartFlight}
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

  return null
}

export default Jogo
