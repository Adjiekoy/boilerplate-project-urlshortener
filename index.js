
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const dns = require('dns');

const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

// Parse form submissions
app.use(express.urlencoded({ extended: false }));

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Store URL mappings in memory
const urlDatabase = new Map();
let urlCounter = 1;

// Create a shortened URL
app.post('/api/shorturl', function(req, res) {
  const originalUrl = req.body.url;

  let parsedUrl;

  // Validate URL format
  try {
    parsedUrl = new URL(originalUrl);

    if (
      parsedUrl.protocol !== 'http:' &&
      parsedUrl.protocol !== 'https:'
    ) {
      return res.json({ error: 'invalid url' });
    }
  } catch (error) {
    return res.json({ error: 'invalid url' });
  }

  // Check whether the hostname exists
  dns.lookup(parsedUrl.hostname, function(error) {
    if (error) {
      return res.json({ error: 'invalid url' });
    }

    const shortUrl = urlCounter++;

    urlDatabase.set(shortUrl, originalUrl);

    return res.json({
      original_url: originalUrl,
      short_url: shortUrl
    });
  });
});

// Redirect to original URL
app.get('/api/shorturl/:short_url', function(req, res) {
  const shortUrl = Number(req.params.short_url);

  const originalUrl = urlDatabase.get(shortUrl);

  if (!originalUrl) {
    return res.status(404).json({ error: 'invalid url' });
  }

  return res.redirect(originalUrl);
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
