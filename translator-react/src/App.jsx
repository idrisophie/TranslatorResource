import { useState } from 'react'

const API_URL = 'http://localhost:8080/api/translate'

// Identifiants Basic Auth (doivent correspondre a application.properties cote backend)
const USERNAME = 'translator'
const PASSWORD = 'translator123'

export default function App() {
  const [text, setText] = useState('')
  const [translation, setTranslation] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleTranslate(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setTranslation('')

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Basic ' + btoa(`${USERNAME}:${PASSWORD}`)
        },
        body: JSON.stringify({
          text,
          sourceLanguage: 'English',
          targetLanguage: 'Moroccan Arabic Dialect (Darija)'
        })
      })

      if (!response.ok) {
        throw new Error(`Erreur serveur : ${response.status}`)
      }

      const data = await response.json()
      setTranslation(data.translatedText)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: '40px auto', fontFamily: 'sans-serif' }}>
      <h1>Traducteur Anglais → Darija (Gemini)</h1>
      <form onSubmit={handleTranslate}>
        <textarea
          rows={5}
          style={{ width: '100%' }}
          placeholder="Ecrivez un texte en anglais..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" disabled={loading || !text} style={{ marginTop: 10 }}>
          {loading ? 'Traduction...' : 'Traduire'}
        </button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {translation && (
        <div style={{ marginTop: 20, padding: 10, background: '#f3f3f3' }}>
          <strong>Traduction :</strong>
          <p>{translation}</p>
        </div>
      )}
    </div>
  )
}
