const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');

const typeColors = {
  fire: '#FDDFDF',
  grass: '#DEFDE0',
  electric: '#FCF7DE',
  water: '#DEF3FD',
  ground: '#f4e7da',
  rock: '#d5d5d4',
  fairy: '#fceaff',
  poison: '#98d7a5',
  bug: '#f8d5a3',
  dragon: '#97b3e6',
  psychic: '#eaeda1',
  flying: '#F5F5F5',
  fighting: '#E6E0D4',
  normal: '#F5F5F5'
};

function setStatus(text, type = 'subtle') {
  if (!text) {
    statusEl.textContent = '';
    statusEl.className = 'status subtle';
    return;
  }
  statusEl.textContent = text;
  statusEl.className = 'status ' + type;
}

function clearResults() {
  resultsEl.innerHTML = '';
}

function createStatRow(stat) {
  const percentage = Math.min(100, (stat.value / 150) * 100);
  return `
    <div class="stat-row">
      <span class="stat-label">${stat.name}</span>
      <div class="stat-bar">
        <div class="stat-bar-fill" style="width:${percentage}%"></div>
      </div>
      <span class="stat-value">${stat.value}</span>
    </div>
  `;
}

function renderPokemonCard(pokemon) {
  const bgColor = typeColors[pokemon.types[0]] || 'rgba(255,255,255,0.9)';
  const species = pokemon.species || {};

  const eggGroups = (species.eggGroups || []).map(g => `<span class="badge">${g}</span>`).join('');
  const traits = [];

  if (species.color) traits.push(`<span class="badge">color: ${species.color}</span>`);
  if (species.habitat) traits.push(`<span class="badge">habitat: ${species.habitat}</span>`);
  if (species.shape) traits.push(`<span class="badge">shape: ${species.shape}</span>`);
  if (species.generation) traits.push(`<span class="badge">generation: ${species.generation}</span>`);
  if (species.isLegendary) traits.push('<span class="badge">legendary</span>');
  if (species.isMythical) traits.push('<span class="badge">mythical</span>');
  if (typeof species.captureRate === 'number') traits.push(`<span class="badge">capture: ${species.captureRate}</span>`);
  if (typeof species.baseHappiness === 'number') traits.push(`<span class="badge">happiness: ${species.baseHappiness}</span>`);

  const html = `
    <section class="pokemon-card" style="background-color:${bgColor}">
      <div class="pokemon-main">
        <div class="pokemon-info">
          <h2>
            ${pokemon.name.charAt(0).toUpperCase() + pokemon.name.slice(1)}
            <span class="pokemon-id">#${pokemon.id}</span>
          </h2>
          <div class="types">
            ${pokemon.types
              .map(t => `<span class="type-pill">${t}</span>`)
              .join('')}
          </div>
          <div class="meta">
            <div>
              <span class="label">Height</span>
              <span>${pokemon.height}</span>
            </div>
            <div>
              <span class="label">Weight</span>
              <span>${pokemon.weight}</span>
            </div>
            <div>
              <span class="label">Base XP</span>
              <span>${pokemon.baseExperience}</span>
            </div>
          </div>
          <div class="abilities">
            <span class="label">Abilities</span>
            <div class="ability-list">
              ${pokemon.abilities
                .map(a => `<span class="ability-pill">${a}</span>`)
                .join('')}
            </div>
          </div>
          <div class="extra-info">
            ${traits.length ? `<div class="badge-row">${traits.join('')}</div>` : ''}
            ${eggGroups ? `<div class="badge-row">${eggGroups}</div>` : ''}
            ${
              species.flavorText
                ? `<p class="flavor-text">“${species.flavorText}”</p>`
                : ''
            }
          </div>
        </div>
        <div class="pokemon-image">
          ${
            pokemon.sprite
              ? `<img src="${pokemon.sprite}" alt="${pokemon.name}" />`
              : ''
          }
        </div>
      </div>
      <div class="stats">
        <h3>Base Stats</h3>
        ${pokemon.stats.map(createStatRow).join('')}
      </div>
    </section>
  `;

  resultsEl.innerHTML = html;
}

async function fetchPokemon(name) {
  try {
    setStatus('Loading...');
    clearResults();
    const res = await fetch(`/api/pokemon/${encodeURIComponent(name)}`);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 404) {
        setStatus(data.error || 'Pokémon not found.', 'error');
      } else if (res.status === 400) {
        setStatus(data.error || 'Invalid request.', 'error');
      } else if (res.status === 502) {
        setStatus(data.error || 'Upstream API error. Please try again.', 'error');
      } else {
        setStatus(data.error || 'Failed to fetch Pokémon.', 'error');
      }
      return;
    }

    setStatus('');
    renderPokemonCard(data);
  } catch (err) {
    console.error(err);
    setStatus('Network error. Please try again.', 'error');
  }
}

searchForm.addEventListener('submit', event => {
  event.preventDefault();
  const name = searchInput.value.trim();
  if (!name) {
    setStatus('Please enter a Pokémon name.', 'error');
    clearResults();
    return;
  }
  fetchPokemon(name);
});
