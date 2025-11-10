import React, { useState } from 'react'

export default function AuthModal({ mode = 'login', onClose, onLoginSuccess }) {
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const url = mode === 'login' ? '/api/Auth/login' : '/api/Auth/register'
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ userName, password })
      })

      if (!res.ok) {
        const text = await res.text()
        alert(`Request failed: ${res.status}\n${text}`)
        return
      }

      const data = await res.json()
      if (mode === 'login') {
        const token = data.token
        if (token) {
          onLoginSuccess && onLoginSuccess(token)
        } else {
          alert('Login response did not contain a token')
        }
      } else {
        alert('Registered: ' + JSON.stringify(data))
        onClose && onClose()
      }
    } catch (err) {
      alert('Error: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
        <form onSubmit={submit}>
          <label>
            Username
            <input value={userName} onChange={(e) => setUserName(e.target.value)} required />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <div className="modal-actions">
            <button type="button" onClick={onClose} disabled={loading}>Cancel</button>
            <button type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register'}</button>
          </div>
        </form>
      </div>
    </div>
  )
}
