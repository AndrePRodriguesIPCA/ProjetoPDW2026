import { useState, useEffect } from 'react'
import GameButton from '../components/GameButton.jsx'
import Panel from '../components/Panel.jsx'
import { useGameSettings } from '../context/GameSettingsContext.jsx'
import { getRandomFlightLocation } from '../data/flightLocations.js'
import { getWeather } from '../services/weatherService.js'

function Jogo() {
  const [estadoJogo, setEstadoJogo] = useState('preparacao')

  const [location, setLocation] = useState(null)
  const [weather, setWeather] = useState(null)

  const [loadingLocation, setLoadingLocation] = useState(true)
  const [loadingWeather, setLoadingWeather] = useState(false)

  const [locationRequest, setLocationRequest] = useState(0)

  const { controlMode } = useGameSettings()

  const modoTexto =
    controlMode === 'keyboard' ? 'Teclado' : 'Câmara (a integrar)'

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


  // 2. OBTER A METEOROLOGIA DA LOCALIZAÇÃO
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


  // 3. COMEÇAR UMA NOVA PARTIDA
  function restartFlight() {
    setEstadoJogo('preparacao')

    //Limpar os dados da partida anterior.
    setLocation(null)
    setWeather(null)

    //Preparar um novo pedido à API.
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

          <p>Modo de controlo: {modoTexto}</p>

          {loadingLocation && (
            <p>A escolher uma localização aleatória...</p>
          )}

          {!loadingLocation && location && (
            <>
              <h2>{location.name}</h2>

              {location.source === 'fallback' ? (
                <p className="weather-warning">
                  Não foi possível obter uma localização aleatória.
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
                  A utilizar dados meteorológicos locais de reserva.
                </p>
              ) : (
                <p className="weather-success">
                  Meteorologia real carregada da Open-Meteo.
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
                !weather
              }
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
              <span>VENTO</span>
              <strong>{weather.windSpeed.toFixed(1)} km/h</strong>
            </div>

          </div>

          <div className="game-flow-scene">
            <h2>Cenário de voo</h2>

            <p>{location.name}</p>

            <p>
              Temperatura: {weather.temperature.toFixed(1)} °C
            </p>

            <p>
              Meteorologia: {weather.source === 'api' ? 'Real' : 'Dados de reserva'}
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
