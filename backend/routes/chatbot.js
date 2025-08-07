// routes/chatbot.js
const express = require('express');
const axios = require('axios');
const auth = require('../middleware/authMiddleware');
const router = express.Router();

// Cheia API din variabilele de mediu
const OPENROUTER_API_KEY = process.env.DEEPSEEK_API_KEY;

// Middleware de autentificare
router.use(auth);

router.post('/', async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Mesajul este obligatoriu' });
    }

    try {
        // Contextul pentru asistent
        const context = `Ești un asistent virtual pentru platforma educațională EduSmart. 
        Ajuți studenții să găsească informații despre cursuri, să înțeleagă cum să se înroleze
        și să răspunzi la întrebări generale despre procesul educațional.`;

        const response = await axios.post(
            'https://openrouter.ai/api/v1/chat/completions',
            {
                model: 'deepseek/deepseek-r1:free',
                messages: [
                    { role: 'system', content: context },
                    { role: 'user', content: message }
                ],
                temperature: 0.7,
                max_tokens: 500
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
                    'HTTP-Referer': '<YOUR_SITE_URL>', // Opțional
                    'X-Title': '<YOUR_SITE_NAME>'       // Opțional
                }
            }
        );

        const reply = response.data.choices[0].message.content;
        res.json({ reply });

    } catch (error) {
        console.error('Eroare la comunicarea cu OpenRouter:', error.response?.data || error.message);
        res.status(500).json({
            error: 'Eroare la procesarea cererii',
            details: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

module.exports = router;
