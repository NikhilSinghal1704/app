import React, { useState, useEffect, createContext } from 'react'
import AuthModal from './components/AuthModal'

export const TokenContext = createContext({ token: null, setToken: () => {} })

export default function App() {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('auth_token') || null
    } catch (e) {
      return null
    }
  })

  useEffect(() => {
    try {
      if (token) localStorage.setItem('auth_token', token)
      else localStorage.removeItem('auth_token')
    } catch (e) {
      // ignore
    }
  }, [token])

  const [modalMode, setModalMode] = useState(null)

  const openModal = (mode) => setModalMode(mode)
  const closeModal = () => setModalMode(null)

  const handleLoginSuccess = (newToken) => {
    setToken(newToken)
    closeModal()
  }

  const callProtected = async () => {
    if (!token) {
      alert('No token set. Please login first.')
      return
    }

    try {
      const res = await fetch('/api/Auth/protected', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      const text = await res.text()
      alert(`Status: ${res.status}\nResponse: ${text}`)
    } catch (e) {
      alert('Error calling protected endpoint: ' + e.message)
    }
  }

  return (
    <TokenContext.Provider value={{ token, setToken }}>
      <div className="app-root">
        <h1>AuthFront (Vite + React)</h1>
        <div className="buttons">
          <button onClick={() => openModal('login')}>Login</button>
          <button onClick={() => openModal('register')}>Register</button>
          <button onClick={callProtected}>Protected</button>
        </div>

        {modalMode && (
          <AuthModal
            mode={modalMode}
            onClose={closeModal}
            onLoginSuccess={handleLoginSuccess}
          />
        )}

        <div className="status">
          <strong>Token:</strong> {token ? <span className="token">{token}</span> : <em>not set</em>}
        </div>
      </div>
    </TokenContext.Provider>
  )
}
