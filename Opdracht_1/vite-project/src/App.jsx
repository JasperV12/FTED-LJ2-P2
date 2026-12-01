import { useEffect, useState } from 'react'
import './App.css'

const gardenAnimals = [
  'rabbit',
  'squirrel',
  'hedgehog',
  'robin',
  'sparrow',
  'frog',
  'butterfly',
  'bee',
]

function App() {
  const apiKey = import.meta.env.VITE_API_NINJAS_KEY
  const [categories, setCategories] = useState([])
  const [animals, setAnimals] = useState([])
  const [error, setError] = useState('')
  const [animalError, setAnimalError] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    fetch('/categories.json')
      .then((response) => {
        if (!response.ok) throw new Error('Could not load categories.')
        return response.json()
      })
      .then(setCategories)
      .catch((loadError) => setError(loadError.message))
  }, [])

  useEffect(() => {
    if (!apiKey) return

    const controller = new AbortController()

    async function fetchAnimals() {
      try {
        const results = await Promise.all(
          gardenAnimals.map(async (name) => {
            const response = await fetch(
              `https://api.api-ninjas.com/v1/animals?name=${encodeURIComponent(name)}`,
              {
                headers: { 'X-Api-Key': apiKey },
                signal: controller.signal,
              },
            )

            if (!response.ok) {
              const errorData = await response.json()
              throw new Error(
                errorData.error || `Animal API request failed (${response.status}).`,
              )
            }

            const data = await response.json()

            if (!Array.isArray(data) || data.length === 0) {
              throw new Error(`No animal found for "${name}".`)
            }

            return data
          }),
        )

        const uniqueAnimals = []
        results.forEach((matches) => {
          const animal = matches.find(
            (match) =>
              !uniqueAnimals.some(
                (existing) => existing.name.toLowerCase() === match.name.toLowerCase(),
              ),
          )
          if (animal) uniqueAnimals.push(animal)
        })

        if (uniqueAnimals.length < 8) {
          throw new Error('The API did not return eight different animals.')
        }

        setAnimals(uniqueAnimals)
      } catch (loadError) {
        if (loadError.name !== 'AbortError') {
          setAnimalError(loadError.message)
        }
      }
    }

    fetchAnimals()
    return () => controller.abort()
  }, [apiKey])

  return (
    <div id="top">
      <header className="header">
        <a href="#top">Florist</a>
        <button
          className="menu-button"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          aria-controls="site-navigation"
        >
          <span aria-hidden="true">☰</span>
        </button>
        <nav
          id="site-navigation"
          className={menuOpen ? 'navigation open' : 'navigation'}
          aria-label="Main navigation"
        >
          <a href="#top">Home</a>
          <a href="#categories">Roses</a>
          <a href="#categories">Bouquets</a>
          <a href="#categories">Plants</a>
          <a href="#categories">Gifts</a>
          <a href="#shop">Location</a>
        </nav>
      </header>

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div>
            <h1 id="hero-title">Fresh Flowers, Thoughtfully Arranged</h1>
            <p>
              Seasonal blooms crafted for everyday moments and meaningful
              occasions. Sourced responsibly and arranged with care.
            </p>
            <a className="button" href="#categories">Shop Flowers</a>
          </div>
          <div className="hero-photo">
            <img
              src="https://images.unsplash.com/photo-1523438885200-e635ba2c371e?auto=format&fit=crop&w=1200&q=85"
              alt="A colorful flower bouquet"
            />
            <h2>Indoor Plants</h2>
          </div>
        </section>

        <section
          className="categories"
          id="categories"
          aria-label="Flower categories"
        >
          {error ? (
            <p role="alert">{error}</p>
          ) : (
            categories.map((category) => (
              <article className="category" key={category.id}>
                <h2>{category.title}</h2>
                <p>{category.description}</p>
              </article>
            ))
          )}
        </section>

        <section
          className="animal-section"
          id="animals"
          aria-labelledby="animals-title"
        >
          <h2 id="animals-title">Animals in the Garden</h2>
          {animalError ? (
            <p role="alert">{animalError}</p>
          ) : !apiKey ? (
            <p role="status">Add your API key to .env.local to load garden animals.</p>
          ) : animals.length === 0 ? (
            <p role="status">Loading animals...</p>
          ) : (
            <div className="animal-grid">
              {animals.map((animal) => (
                <article className="category" key={animal.name}>
                  <h3>{animal.name}</h3>
                  <p>{animal.characteristics?.habitat || 'Garden visitor'}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section
          className="shop"
          id="shop"
          aria-labelledby="shop-title"
        >
          <img
            src="https://images.unsplash.com/photo-1487530811176-3780de880c2d?auto=format&fit=crop&w=1200&q=85"
            alt="Flowers in a florist shop"
          />
          <div>
            <h2 id="shop-title">Visit Our Shop</h2>
            <address>
              123 Flower Street<br />
              Garden District<br />
              Bloomtown, BT 45678
            </address>
            <p>
              Open Monday to Saturday<br />
              9:00 AM – 6:00 PM
            </p>
          </div>
        </section>

        <footer className="footer">
          <span>Instagram</span>
          <span>Facebook</span>
          <span>Pinterest</span>
          <span>Twitter</span>
        </footer>
      </main>
    </div>
  )
}

export default App
