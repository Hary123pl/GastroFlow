import { useEffect, useState } from 'react'

export default function App() {
  const [menu, setMenu] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch('http://localhost:8000/api/menu')
      .then((res) => res.json())
      .then((data) => setMenu(data))
      .catch((err) => setError(err.message))
  }, [])

  return (
    <div style={{ fontFamily: 'sans-serif', maxWidth: 600, margin: '40px auto' }}>
      <h1>GastroFlow — Menu z Oracle</h1>
      {error && <p style={{ color: 'red' }}>Błąd połączenia z API: {error}</p>}
      <ul>
        {menu.map((item) => (
          <li key={item.id}>
            <strong>{item.nazwa}</strong> ({item.kategoria}) — {item.cena.toFixed(2)} PLN
          </li>
        ))}
      </ul>
    </div>
  )
}
