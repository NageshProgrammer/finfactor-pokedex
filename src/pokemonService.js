const axios = require('axios');
const { LRUCache } = require('./cache');

const POKE_API_BASE = 'https://pokeapi.co/api/v2';

const cache = new LRUCache(200, 10 * 60 * 1000); // 10 min TTL

async function getPokemonByName(name) {
  const key = name.toLowerCase().trim();
  if (!key) {
    const error = new Error('Name is required');
    error.statusCode = 400;
    throw error;
  }

  const cached = cache.get(key);
  if (cached) {
    return cached;
  }

  try {
    const res = await axios.get(`${POKE_API_BASE}/pokemon/${encodeURIComponent(key)}`, {
      timeout: 5000
    });
    const data = res.data;

    let speciesData = null;
    try {
      const speciesRes = await axios.get(data.species.url, { timeout: 5000 });
      speciesData = speciesRes.data;
    } catch (speciesErr) {
      console.warn('Failed to fetch species data for', key, speciesErr.message || speciesErr);
    }

    const normalized = normalizePokemon(data, speciesData);

    cache.set(key, normalized);
    return normalized;
  } catch (err) {
    if (err.response && err.response.status === 404) {
      const error = new Error('Pokemon not found');
      error.statusCode = 404;
      throw error;
    }
    console.error('Error fetching from PokeAPI:', err.message || err);
    const error = new Error('Failed to fetch from upstream API');
    error.statusCode = 502;
    throw error;
  }
}

function normalizePokemon(data, speciesData) {
  const base = {
    name: data.name,
    id: data.id,
    sprite:
      (data.sprites.other &&
        data.sprites.other['official-artwork'] &&
        data.sprites.other['official-artwork'].front_default) ||
      data.sprites.front_default,
    types: data.types.map(t => t.type.name),
    height: data.height,
    weight: data.weight,
    baseExperience: data.base_experience,
    abilities: data.abilities.map(a => a.ability.name),
    stats: data.stats.map(s => ({
      name: s.stat.name,
      value: s.base_stat
    }))
  };

  if (!speciesData) {
    return base;
  }


  const englishFlavor = (speciesData.flavor_text_entries || []).find(
    entry => entry.language && entry.language.name === 'en'
  );

  const flavorText = englishFlavor
    ? englishFlavor.flavor_text.replace(/\s+/g, ' ').replace(/\f/g, ' ').trim()
    : null;

  const eggGroups = (speciesData.egg_groups || []).map(g => g.name);
  const habitat = speciesData.habitat ? speciesData.habitat.name : null;
  const color = speciesData.color ? speciesData.color.name : null;
  const shape = speciesData.shape ? speciesData.shape.name : null;
  const generation = speciesData.generation ? speciesData.generation.name : null;

  return {
    ...base,
    species: {
      flavorText,
      color,
      habitat,
      shape,
      generation,
      eggGroups,
      isLegendary: !!speciesData.is_legendary,
      isMythical: !!speciesData.is_mythical,
      captureRate: speciesData.capture_rate,
      baseHappiness: speciesData.base_happiness
    }
  };
}

module.exports = { getPokemonByName };
