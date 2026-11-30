import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { loadAll } from './lib'

const Data = createContext()

// Polls while the app is visible so challenges, photos and verdicts from friends show up on their own.
export function DataProvider({ me, children }) {
  const [data, setData] = useState({ people: {}, friends: [], rounds: null })
  const [error, setError] = useState()

  const refresh = useCallback(
    () =>
      loadAll(me).then(
        (d) => {
          setData(d)
          setError()
        },
        (e) => {
          console.error(e)
          setError(true)
        },
      ),
    [me],
  )

  useEffect(() => {
    refresh()
    const tick = () => document.visibilityState === 'visible' && refresh()
    const timer = setInterval(tick, 5000)
    addEventListener('focus', tick)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [refresh])

  return <Data.Provider value={{ me, ...data, error, refresh }}>{children}</Data.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useData = () => useContext(Data)
