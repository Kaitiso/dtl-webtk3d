// routes/proxy.js - Proxy routes for CORS bypass
const express = require('express');
const router = express.Router();

// Proxy GLTF models from Meshy.ai to bypass CORS
router.get('/model', async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ error: 'Model URL is required' });
    }

    // Validate URL is from Meshy.ai
    if (!url.includes('meshy.ai') && !url.includes('amazonaws.com')) {
      return res.status(400).json({ error: 'Invalid model URL' });
    }

    console.log(`🔄 Proxying model from: ${url}`);

    // Fetch the model file
    const response = await fetch(url);

    if (!response.ok) {
      console.error(`❌ Failed to fetch model: ${response.status}`);
      return res.status(response.status).json({ 
        error: `Failed to fetch model: ${response.status}` 
      });
    }

    // Get content type and length
    const contentType = response.headers.get('content-type') || 'application/octet-stream';
    const contentLength = response.headers.get('content-length');

    // Set appropriate headers
    res.set({
      'Content-Type': contentType,
      'Content-Length': contentLength,
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'public, max-age=3600', // Cache for 1 hour
    });

    // Stream the response
    const buffer = await response.arrayBuffer();
    res.send(Buffer.from(buffer));

    console.log(`✅ Model proxied successfully (${contentLength} bytes)`);

  } catch (error) {
    console.error('❌ Proxy error:', error);
    res.status(500).json({ error: 'Failed to proxy model' });
  }
});

// Proxy thumbnail images
router.get('/thumbnail', async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ error: 'Thumbnail URL is required' });
    }

    // Validate URL
    if (!url.includes('meshy.ai') && !url.includes('amazonaws.com')) {
      return res.status(400).json({ error: 'Invalid thumbnail URL' });
    }

    console.log(`🖼️ Proxying thumbnail from: ${url}`);

    const response = await fetch(url);

    if (!response.ok) {
      return res.status(response.status).json({ 
        error: `Failed to fetch thumbnail: ${response.status}` 
      });
    }

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const contentLength = response.headers.get('content-length');

    res.set({
      'Content-Type': contentType,
      'Content-Length': contentLength,
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Cache-Control': 'public, max-age=86400', // Cache for 24 hours
    });

    const buffer = await response.arrayBuffer();
    res.send(Buffer.from(buffer));

    console.log(`✅ Thumbnail proxied successfully`);

  } catch (error) {
    console.error('❌ Thumbnail proxy error:', error);
    res.status(500).json({ error: 'Failed to proxy thumbnail' });
  }
});

module.exports = router;