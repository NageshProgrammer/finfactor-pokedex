const express = require('express');
const { getPokemonByName } = require('../pokemonService');

const router = express.Router();

router.get('/:name', async (req, res) => {
  const { name } = req.params;

  try {
    const pokemon = await getPokemonByName(name);
    res.json(pokemon);
  } catch (err) {
    const status = err.statusCode || 500;
    res.status(status).json({ error: err.message || 'Internal server error' });
  }
});

module.exports = router;
