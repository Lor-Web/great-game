import { useEffect } from 'react'
import { useStore } from 'react-redux'
import { Outlet } from 'react-router-dom'
import UserController from '../../api/Controllers/UserController'
import type { RootState } from '../../store'

export const AuthInitializer = () => {
  const store = useStore<RootState>()

  useEffect(() => {
    if (!store.getState().user.isLoading) return

    const controller = new AbortController()

    UserController.getUser(store.dispatch, controller.signal).catch(error => {
      if (!controller.signal.aborted) {
        console.error('Auth initialization error:', error)
      }
    })

    return () => {
      controller.abort()
    }
  }, [store])

  return <Outlet />
}
