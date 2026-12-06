// Зовнішній API: запит за URL (рис. 1 методички)
const request = require('supertest');
const { expect } = require('chai');

describe('Dog API (https://dog.ceo)', () => {
    it('GET /api/breeds/image/random повертає посилання на зображення', async () => {
        const res = await request('https://dog.ceo')
            .get('/api/breeds/image/random')
            .expect('Content-Type', /json/)
            .expect(200);

        expect(res.body.status).to.equal('success');
        expect(res.body.message).to.match(/^https:\/\/images\.dog\.ceo\/breeds\/.+\.(jpe?g|png)$/i);
    });
});
