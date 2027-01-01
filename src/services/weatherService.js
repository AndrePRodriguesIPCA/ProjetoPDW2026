import weatherFallback from '../data/weatherFallback.json'

//Pede a meteorologia para as coordenadas recebidas
export async function getWeather(latitude, longitude, signal) {
  const timeoutController = new AbortController()

  const timeoutId = setTimeout(() => {
    timeoutController.abort()
  }, 10000)

  const abortRequest = () => {
    timeoutController.abort()
  }

  if (signal) {
    if (signal.aborted) {
      timeoutController.abort()
    } else {
      signal.addEventListener('abort', abortRequest)
    }
  }

  try {
    const parameters = new URLSearchParams({
      latitude: latitude,
      longitude: longitude,

      current: [
        'temperature_2m',
        'precipitation',
        'is_day',
        'weather_code',
        'wind_speed_10m',
        'wind_direction_10m',
        'wind_gusts_10m',
        'cloud_cover'
      ].join(','),

      hourly: [
        'visibility',
        'shortwave_radiation',
        'cape'
      ].join(','),

      timezone: 'auto',
      forecast_days: '1'
    })

    const url =
      `https://api.open-meteo.com/v1/forecast?${parameters.toString()}`

    const response = await fetch(url, {
      signal: timeoutController.signal
    })

    if (!response.ok) {
      throw new Error('A API não respondeu corretamente.')
    }

    const data = await response.json()

    if (data.error) {
      throw new Error(data.reason)
    }

    const current = data.current
    const hourly = data.hourly

    if (!current || !hourly || !hourly.time) {
      throw new Error('A resposta da API está incompleta.')
    }

    const currentHour = current.time.slice(0, 13)

    const hourIndex = hourly.time.findIndex((time) => {
      return time.slice(0, 13) === currentHour
    })

    if (hourIndex === -1) {
      throw new Error('Não foi possível encontrar a hora atual.')
    }

    const weatherValues = [
      current.temperature_2m,
      current.precipitation,
      current.is_day,
      current.weather_code,
      current.wind_speed_10m,
      current.wind_direction_10m,
      current.wind_gusts_10m,
      current.cloud_cover,
      hourly.visibility[hourIndex],
      hourly.shortwave_radiation[hourIndex],
      hourly.cape[hourIndex]
    ]

    const validValues = weatherValues.every((value) => {
      return typeof value === 'number' && Number.isFinite(value)
    })

    if (!validValues) {
      throw new Error('Faltam alguns dados meteorológicos.')
    }

    return {
      temperature: current.temperature_2m,
      windSpeed: current.wind_speed_10m,
      windDirection: current.wind_direction_10m,
      windGusts: current.wind_gusts_10m,
      precipitation: current.precipitation,
      visibility: hourly.visibility[hourIndex],
      shortwaveRadiation: hourly.shortwave_radiation[hourIndex],
      cape: hourly.cape[hourIndex],
      isDay: current.is_day,
      cloudCover: current.cloud_cover,
      weatherCode: current.weather_code,
      source: 'api'
    }

  } catch (error) {
    if (signal && signal.aborted) {
      throw error
    }

    console.warn('A utilizar meteorologia de reserva:', error)

    return {
      ...weatherFallback,
      source: 'fallback'
    }

  } finally {
    clearTimeout(timeoutId)

    if (signal) {
      signal.removeEventListener('abort', abortRequest)
    }
  }
}
