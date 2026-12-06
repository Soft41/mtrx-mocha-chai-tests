// Внутрішній API: Supertest сам запускає сервер для Express-застосунку
const request = require('supertest');
const { expect } = require('chai');
const app = require('../src/app');

describe('Express-застосунок (локальний Dog API)', () => {
    it('GET /api/breeds/image/random повертає 200 і JSON', async () => {
        const res = await request(app)
            .get('/api/breeds/image/random')
            .expect('Content-Type', /json/)
            .expect(200);

        expect(res.body).to.deep.equal({
            message: 'https://example.com/',
            status: 'success',
        });
    });

    it('GET /api/breeds/list/all повертає перелік порід', async () => {
        const res = await request(app).get('/api/breeds/list/all').expect(200);
        expect(res.body.message).to.include.all.keys('hound', 'terrier', 'akita');
        expect(res.body.message.hound).to.be.an('array').that.includes('basset');
    });

    it('GET /api/breed/:breed/list для невідомої породи повертає 404', async () => {
        const res = await request(app).get('/api/breed/unicorn/list').expect(404);
        expect(res.body).to.include({ status: 'error', code: 404 });
    });

    it('callback-стиль з .end(), як у методичці', (done) => {
        request(app)
            .get('/api/breeds/image/random')
            .expect(200)
            .end((err, res) => {
                if (err) return done(err);
                expect(res.body.status).to.equal('success');
                done();
            });
    });
});
