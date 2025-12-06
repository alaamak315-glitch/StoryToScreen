const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Server is running' });
});

// Generate video endpoint
app.post('/api/generate', async (req, res) => {
    try {
        const { prompt, style } = req.body;

        if (!prompt || prompt.length < 10) {
            return res.status(400).json({
                error: 'Prompt must be at least 10 characters long'
            });
        }

        // Get API key from environment
        const apiKey = process.env.REPLICATE_API_KEY;
        if (!apiKey) {
            return res.status(500).json({
                error: 'Server configuration error - API key not set'
            });
        }

        // Enhance prompt with cinematic style
        const enhancedPrompt = `${prompt}. Cinematic ${style || 'realistic'} style, smooth camera movement, high quality.`;

        // Call Replicate API
        const response = await fetch('https://api.replicate.com/v1/models/minimax/video-01/predictions', {
            method: 'POST',
            headers: {
                'Authorization': `Token ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                input: {
                    prompt: enhancedPrompt,
                    prompt_optimizer: true
                }
            })
        });

        if (!response.ok) {
            const error = await response.json();
            return res.status(response.status).json({
                error: error.detail || 'Failed to create video'
            });
        }

        const data = await response.json();
        res.json({
            id: data.id,
            status: data.status
        });

    } catch (error) {
        console.error('Generate error:', error);
        res.status(500).json({
            error: 'Internal server error'
        });
    }
});

// Check video status endpoint
app.get('/api/status/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const apiKey = process.env.REPLICATE_API_KEY;
        if (!apiKey) {
            return res.status(500).json({
                error: 'Server configuration error'
            });
        }

        const response = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
            headers: {
                'Authorization': `Token ${apiKey}`
            }
        });

        if (!response.ok) {
            return res.status(response.status).json({
                error: 'Failed to check status'
            });
        }

        const data = await response.json();
        res.json({
            id: data.id,
            status: data.status,
            output: data.output,
            error: data.error
        });

    } catch (error) {
        console.error('Status check error:', error);
        res.status(500).json({
            error: 'Internal server error'
        });
    }
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📝 API endpoints:`);
    console.log(`   POST /api/generate - Generate video`);
    console.log(`   GET  /api/status/:id - Check video status`);
});
