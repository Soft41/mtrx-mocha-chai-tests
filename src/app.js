// Express-застосунок за мотивами Dog API (рис. 2 методички)
const express = require('express');

const BREEDS = {
    hound: ['afghan', 'basset', 'blood'],
    terrier: ['american', 'border', 'irish'],
    akita: [],
};

const app = express();

app.get('/api/breeds/image/random', (req, res) => {
    res.status(200).json({
        message: 'https://example.com/',
        status: 'success',
    });
});

app.get('/api/breeds/list/all', (req, res) => {
    res.status(200).json({ message: BREEDS, status: 'success' });
});

app.get('/api/breed/:breed/list', (req, res) => {
    const sub = BREEDS[req.params.breed];
    if (!sub) {
        return res.status(404).json({
            message: 'Breed not found (main breed does not exist)',
            status: 'error',
            code: 404,
        });
    }
    res.status(200).json({ message: sub, status: 'success' });
});

module.exports = app;
