// GoREST: методи читання (GET) — доступні без токена
const { expect } = require('chai');
const { api, API } = require('./helpers');

const USER_KEYS = ['id', 'name', 'email', 'gender', 'status'];

describe('GoREST: читання ресурсів (GET)', () => {
    let someUser;

    it('GET /users повертає 200 і масив користувачів', async () => {
        const res = await api()
            .get(`${API}/users`)
            .expect('Content-Type', /application\/json/)
            .expect(200);

        expect(res.body).to.be.an('array').that.is.not.empty;
        for (const user of res.body) {
            expect(user).to.have.all.keys(USER_KEYS);
            expect(user.gender).to.be.oneOf(['male', 'female']);
            expect(user.status).to.be.oneOf(['active', 'inactive']);
        }
        someUser = res.body[0];
    });

    it('GET /users повертає заголовки пагінації', async () => {
        const res = await api()
            .get(`${API}/users`)
            .query({ page: 2, per_page: 5 })
            .expect(200);

        expect(res.body).to.have.lengthOf(5);
        expect(res.headers['x-pagination-page']).to.equal('2');
        expect(res.headers['x-pagination-limit']).to.equal('5');
        expect(Number(res.headers['x-pagination-total'])).to.be.above(0);
    });

    it('GET /users фільтрує за gender та status', async () => {
        const res = await api()
            .get(`${API}/users`)
            .query({ gender: 'female', status: 'active' })
            .expect(200);

        expect(res.body).to.be.an('array');
        for (const user of res.body) {
            expect(user).to.include({ gender: 'female', status: 'active' });
        }
    });

    it('GET /users/:id повертає одного користувача', async () => {
        const res = await api().get(`${API}/users/${someUser.id}`).expect(200);
        expect(res.body).to.deep.equal(someUser);
    });

    it('GET /users/:id для неіснуючого id повертає 404', async () => {
        const res = await api().get(`${API}/users/999999999`).expect(404);
        expect(res.body).to.deep.equal({ message: 'Resource not found' });
    });

    it('GET /posts, /comments, /todos повертають списки', async () => {
        const expected = {
            posts: ['id', 'user_id', 'title', 'body'],
            comments: ['id', 'post_id', 'name', 'email', 'body'],
            todos: ['id', 'user_id', 'title', 'due_on', 'status'],
        };
        for (const [resource, keys] of Object.entries(expected)) {
            const res = await api().get(`${API}/${resource}`).expect(200);
            expect(res.body, resource).to.be.an('array').that.is.not.empty;
            expect(res.body[0], resource).to.include.all.keys(keys);
        }
    });

    it('GET /posts/:id/comments повертає коментарі саме цього поста', async () => {
        const comments = await api().get(`${API}/comments`).expect(200);
        const postId = comments.body[0].post_id;

        const res = await api().get(`${API}/posts/${postId}/comments`).expect(200);
        expect(res.body).to.be.an('array').that.is.not.empty;
        for (const c of res.body) expect(c.post_id).to.equal(postId);
    });
});

describe('GoREST: доступ без токена', () => {
    it('POST /users без токена повертає 401', async () => {
        const res = await api()
            .post(`${API}/users`)
            .send({ name: 'No Token', email: 'no.token@example.com', gender: 'male', status: 'active' })
            .expect(401);
        expect(res.body).to.deep.equal({ message: 'Authentication failed' });
    });

    it('DELETE /users/:id без токена повертає 401 або 404', async () => {
        const res = await api().delete(`${API}/users/1`);
        expect(res.status).to.be.oneOf([401, 404]);
    });
});
