import {
  createContext,
  useContext,
  useState,
  useEffect
} from 'react'

const GameSettingsContext = createContext(null)

export function GameSettingsProvider({ children }) {

  const [controlMode, setControlMode] = useState(() => {
    const savedMode = localStorage.getItem('controlMode')

    if (savedMode === 'camera' || savedMode === 'keyboard') {
      return savedMode
    }

    return 'camera'
  })

  const [musicVolume, setMusicVolume] = useState(() => {
    const savedVolume = localStorage.getItem('musicVolume')

    return savedVolume !== null ? Number(savedVolume) : 70
  })

  const [effectsVolume, setEffectsVolume] = useState(() => {
    const savedVolume = localStorage.getItem('effectsVolume')

    return savedVolume !== null ? Number(savedVolume) : 85
  })

  useEffect(() => {
    localStorage.setItem('controlMode', controlMode)
  }, [controlMode])

  useEffect(() => {
    localStorage.setItem('musicVolume', musicVolume)
  }, [musicVolume])

  useEffect(() => {
    localStorage.setItem('effectsVolume', effectsVolume)
  }, [effectsVolume])

  const settings = {
    controlMode,
    setControlMode,
    musicVolume,
    setMusicVolume,
    effectsVolume,
    setEffectsVolume
  }

  return (
    <GameSettingsContext.Provider value={settings}>
      {children}
    </GameSettingsContext.Provider>
  )
}


export function useGameSettings() {
  const context = useContext(GameSettingsContext)

  if (!context) {
    throw new Error(
      'useGameSettings must be used within a GameSettingsProvider'
    )
  }

  return context
}
