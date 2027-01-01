
const fallbackLocation = {
  id: 'fallback-serra-da-estrela',
  name: 'Serra da Estrela, Portugal',
  latitude: 40.321,
  longitude: -7.611,
  population: null,
  source: 'fallback'
}

//Procura uma cidade aleatória através da GeoHub.
export async function getRandomFlightLocation(signal) {
  try {
    const response = await fetch(
      'https://api.geohub.pm/getrandomCity?limit=1',
      { signal }
    )

    if (!response.ok) {
      throw new Error('Não foi possível obter uma localização.')
    }

    const data = await response.json()

    if (
      !data.city ||
      !data.location ||
      !Array.isArray(data.location.coordinates) ||
      data.location.coordinates.length !== 2
    ) {
      throw new Error('A resposta da GeoHub não tem coordenadas válidas.')
    }

    //GeoJSON utiliza a ordem [longitude, latitude].
    const [longitude, latitude] = data.location.coordinates

    if (
      typeof longitude !== 'number' ||
      typeof latitude !== 'number' ||
      longitude < -180 ||
      longitude > 180 ||
      latitude < -90 ||
      latitude > 90
    ) {
      throw new Error('As coordenadas recebidas são inválidas.')
    }

    return {
      id: `${data.country}-${data.city}`,
      name: data.city,
      latitude: latitude,
      longitude: longitude,
      population: data.population ?? null,
      source: 'api'
    }

  } catch (error) {
    if (signal && signal.aborted) {
      throw error
    }

    console.warn('A utilizar localização de reserva:', error)

    return fallbackLocation
  }
}
