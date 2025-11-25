# Finfactor Pokédex – Coding Challenge
Live Demo of the Project Deployed on Render : https://finfactor-pokedex.onrender.com/

This is a small Pokemon search engine (Pokedex) built as part of the Finfactor Software Engineer coding challenge.

It has **two components in one project**:

- A **web service REST API** built with Node.js and Express that wraps the public [PokeAPI v2](https://pokeapi.co/docs/v2), adds caching, and exposes a clean endpoint.
- A **frontend UI layer** (HTML + CSS + JavaScript) served as static files that consumes this backend API and renders rich Pokémon details.

> The whole app runs locally with a single `npm start` command.

---

## 1. Features

### Backend – Web Service API

- RESTful endpoint: `GET /api/pokemon/:name`
- Uses [PokeAPI v2](https://pokeapi.co/docs/v2):
  - `/pokemon/{name}` – core data (types, stats, abilities, sprites)
  - `/pokemon-species/{id}` – species data (flavor text, egg groups, habitat, legendary flag, etc.)
- Normalizes the response to a frontend-friendly JSON shape:

  ```jsonc
  {
    "name": "pikachu",
    "id": 25,
    "sprite": "https://...",
    "types": ["electric"],
    "height": 4,
    "weight": 60,
    "baseExperience": 112,
    "abilities": ["static", "lightning-rod"],
    "stats": [
      { "name": "hp", "value": 35 },
      { "name": "attack", "value": 55 }
      // ...
    ],
    "species": {
      "flavorText": "When several of these POKéMON gather...",
      "color": "yellow",
      "habitat": "forest",
      "shape": "quadruped",
      "generation": "generation-i",
      "eggGroups": ["field", "fairy"],
      "isLegendary": false,
      "isMythical": false,
      "captureRate": 190,
      "baseHappiness": 70
    }
  }
  ```

- **Caching**:
  - In-memory **LRU (Least Recently Used)** cache
  - Max entries: `200`
  - TTL (expiration): `10 minutes`
  - Avoids repeated calls to PokeAPI for popular Pokémon
- Error handling:
  - `400 Bad Request` – missing or invalid name
  - `404 Not Found` – Pokémon not found in upstream API
  - `502 Bad Gateway` – vendor (PokeAPI) failure
  - `500 Internal Server Error` – unexpected errors
- Health endpoint:
  - `GET /api/health` → `{ "status": "ok" }`

### Frontend – UI Layer

- Clean, responsive UI built with **HTML + CSS + vanilla JavaScript**
- Search bar to look up a Pokémon by name
- Displays rich information:
  - Official artwork / sprite (from `sprites.other["official-artwork"]`)
  - Types (with colored pills)
  - Height, weight, base experience
  - Abilities
  - Base stats as horizontal progress bars
  - Species flavor text, color, habitat, egg groups, legendary / mythical tags, etc.
- User experience:
  - Loading state
  - Meaningful error messages (not found, upstream API error, network error)
  - Mobile-friendly layout

---

## 2. Tech Stack

- **Backend**: Node.js, Express, Axios, CORS
- **Frontend**: HTML, CSS, JavaScript
- **Caching**: Custom in-memory LRU cache implementation

---

## 3. How to Run the Project Locally

### Prerequisites

- [Node.js](https://nodejs.org/) installed (v16+ recommended)
- npm (comes with Node.js)

### Steps

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the server**

   ```bash
   npm start
   ```

3. **Open the app in your browser**

   Go to: [http://localhost:3000](http://localhost:3000)

   - The backend API is available under `/api/pokemon/:name`
   - The frontend UI is served at `/`

---

## 4. API Documentation

### GET `/api/health`

Simple health check.

**Response**

```json
{
  "status": "ok"
}
```

---

### GET `/api/pokemon/:name`

Fetches detailed information about a specific Pokémon.

**Path Parameters:**

- `name` – Pokémon name (case-insensitive), e.g. `pikachu`, `charizard`

**Example Request:**

```bash
GET http://localhost:3000/api/pokemon/pikachu
```

**Example Successful Response (200 OK):**

```json
{
  "name": "pikachu",
  "id": 25,
  "sprite": "https://raw.githubusercontent.com/.../pikachu.png",
  "types": ["electric"],
  "height": 4,
  "weight": 60,
  "baseExperience": 112,
  "abilities": ["static", "lightning-rod"],
  "stats": [
    { "name": "hp", "value": 35 },
    { "name": "attack", "value": 55 },
    { "name": "defense", "value": 40 },
    { "name": "special-attack", "value": 50 },
    { "name": "special-defense", "value": 50 },
    { "name": "speed", "value": 90 }
  ],
  "species": {
    "flavorText": "When several of these POKéMON gather...",
    "color": "yellow",
    "habitat": "forest",
    "shape": "quadruped",
    "generation": "generation-i",
    "eggGroups": ["field", "fairy"],
    "isLegendary": false,
    "isMythical": false,
    "captureRate": 190,
    "baseHappiness": 70
  }
}
```

**Error Responses:**

- `400 Bad Request`

  ```json
  { "error": "Name is required" }
  ```

- `404 Not Found`

  ```json
  { "error": "Pokemon not found" }
  ```

- `502 Bad Gateway`

  ```json
  { "error": "Failed to fetch from upstream API" }
  ```

- `500 Internal Server Error`

  ```json
  { "error": "Internal server error" }
  ```

---

## 5. Code Structure

```text
finfactor-pokedex/
  server.js              # Express app entry point
  package.json
  README.md

  src/
    cache.js             # Generic LRU cache implementation with TTL
    pokemonService.js    # Service for calling PokeAPI & species endpoint
    routes/
      pokemon.js         # Express router for /api/pokemon

  public/
    index.html           # Frontend UI
    styles.css           # Styling for the Pokédex
    app.js               # Frontend logic, calls /api/pokemon/:name
```

- The **service layer** (`pokemonService.js`) is separate from routing, making it easy to extend (e.g., add more endpoints like `/api/pokemon/:name/evolutions`).
- The **cache** is implemented as a reusable class and can be adapted for other entities.

---

## 6. Possible Extensions

If given more time, the following features can be added easily:

- Search suggestions / autocomplete (preload list of Pokémon names using `/pokemon?limit=...`)
- Filter by type (e.g., only show fire-type Pokémon)
- Favorites list stored in `localStorage`
- Additional information from PokeAPI:
  - Evolution chain via `pokemon-species` → `evolution_chain` URL
  - Type damage relations via `/type/{id}`

---

## 7. Notes for Reviewers

This project aims to demonstrate:

- Clean RESTful API design
- Performance improvements via caching (LRU + TTL)
- Separation of concerns (routes vs services vs cache)
- Readable, maintainable JavaScript code
- A simple but polished, mobile-friendly user interface

You can run and test everything locally with Node.js and npm only.
