// app.js
const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Simple in-memory store for favourites
let favourites = [];

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'crypto-quotes-api',
    timestamp: Date.now(),
  });
});

// Get top N coins from CoinGecko
app.get('/coins', async (req, res) => {
  const limit = Number(req.query.limit || 5);

  try {
    const { data } = await axios.get(
      'https://api.coingecko.com/api/v3/coins/markets',
      {
        params: {
          vs_currency: 'usd',
          per_page: limit,
          page: 1,
          order: 'market_cap_desc',
        },
      }
    );

    // We’ll keep the response small & consistent
    const mapped = data.map((coin) => ({
      id: coin.id,
      symbol: coin.symbol,
      name: coin.name,
      current_price: coin.current_price,
      price_change_percentage_24h: coin.price_change_percentage_24h,
    }));

    res.json(mapped);
  } catch (err) {
    console.error('Error fetching coins:', err.message);
    res.status(500).json({ error: 'failed_to_fetch_coins' });
  }
});

// Add a favourite coin by id
app.post('/favourites', (req, res) => {
  const { id } = req.body;

  if (!id) {
    return res.status(400).json({ error: 'id_required' });
  }

  if (!favourites.includes(id)) {
    favourites.push(id);
  }

  res.json({ favourites });
});

// Get favourites
app.get('/favourites', (req, res) => {
  res.json({ favourites });
});

app.listen(PORT, () => {
  console.log(`Crypto Quotes API running at http://localhost:${PORT}`);
});
