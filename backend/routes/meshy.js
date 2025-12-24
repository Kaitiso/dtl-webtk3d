// routes/meshy.js - Meshy.ai API routes
const express = require('express');
const router = express.Router();

// Meshy.ai API configuration
const MESHY_API_KEY = process.env.MESHY_API_KEY;
const MESHY_BASE_URL = 'https://api.meshy.ai/v2';

// Validate API key middleware
const validateApiKey = (req, res, next) => {
  if (!MESHY_API_KEY) {
    return res.status(500).json({ error: 'Meshy.ai API key not configured' });
  }
  next();
};

// Create 3D model generation task
router.post('/generate', validateApiKey, async (req, res) => {
  try {
    const { prompt, artStyle = 'realistic', negativePrompt, seed } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    console.log(`🚀 Creating Meshy.ai task for: "${prompt}"`);

    const response = await fetch(`${MESHY_BASE_URL}/text-to-3d`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${MESHY_API_KEY}`,
      },
      body: JSON.stringify({
        mode: 'preview',
        prompt: prompt,
        art_style: artStyle,
        negative_prompt: negativePrompt || 'low quality, blurry, pixelated',
        seed: seed || Math.floor(Math.random() * 1000000),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Meshy.ai API error:', response.status, errorText);
      return res.status(response.status).json({ 
        error: `Meshy.ai API error: ${errorText}` 
      });
    }

    const result = await response.json();
    console.log('✅ Task created:', result.result);

    res.json({
      success: true,
      taskId: result.result,
      message: 'Generation task created successfully'
    });

  } catch (error) {
    console.error('❌ Generate error:', error);
    res.status(500).json({ error: 'Failed to create generation task' });
  }
});

// Check task status
router.get('/status/:taskId', validateApiKey, async (req, res) => {
  try {
    const { taskId } = req.params;

    console.log(`📊 Checking status for task: ${taskId}`);

    const response = await fetch(`${MESHY_BASE_URL}/text-to-3d/${taskId}`, {
      headers: {
        'Authorization': `Bearer ${MESHY_API_KEY}`,
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ 
        error: `Failed to check status: ${response.status}` 
      });
    }

    const task = await response.json();
    
    res.json({
      success: true,
      task: {
        id: taskId,
        status: task.status,
        progress: task.progress,
        prompt: task.prompt,
        modelUrl: task.model_urls?.glb,
        thumbnailUrl: task.thumbnail_url,
        error: task.error
      }
    });

  } catch (error) {
    console.error('❌ Status check error:', error);
    res.status(500).json({ error: 'Failed to check task status' });
  }
});

// Get user's models
router.get('/models', validateApiKey, async (req, res) => {
  try {
    const response = await fetch(`${MESHY_BASE_URL}/text-to-3d`, {
      headers: {
        'Authorization': `Bearer ${MESHY_API_KEY}`,
      },
    });

    if (!response.ok) {
      return res.status(response.status).json({ 
        error: `Failed to fetch models: ${response.status}` 
      });
    }

    const models = await response.json();
    
    res.json({
      success: true,
      models: models.map(model => ({
        id: model.id,
        prompt: model.prompt,
        status: model.status,
        createdAt: model.created_at,
        modelUrl: model.model_urls?.glb,
        thumbnailUrl: model.thumbnail_url
      }))
    });

  } catch (error) {
    console.error('❌ Models fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch models' });
  }
});

module.exports = router;