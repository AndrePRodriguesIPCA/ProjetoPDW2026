
import { createContext, useContext, useState } from 'react'


const GameSettingsContext = createContext(null)


export function GameSettingsProvider({ children }) {

  const [controlMode, setControlMode] = useState('camera')

  const [musicVolume, setMusicVolume] = useState(70)

  const [effectsVolume, setEffectsVolume] = useState(80)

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
      'useGameSettings deve ser utilizado dentro de GameSettingsProvider'
    )
  }

  return context
}
