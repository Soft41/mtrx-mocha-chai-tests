// GoREST: повний цикл CRUD для /users та вкладені ресурси.
// Потрібен токен у змінній середовища GOREST_TOKEN (див. .env.example).
const { expect } = require('chai');
const { api, auth, API, TOKEN, uniqueEmail } = require('./helpers');

describe('GoREST: CRUD користувача (з токеном)', function () {
    before(function () {
        if (!TOKEN) this.skip();
    });

    const user = {
        name: 'Lab Six Tester',
        email: uniqueEmail(),
        gender: 'male',
        status: 'active',
    };
    let id;

    after(async function () {
        // прибирання, якщо якийсь тест упав посередині
        if (TOKEN && id) await api().delete(`${API}/users/${id}`).set(auth());
    });

    it('POST /users створює користувача (201)', async () => {
        const res = await api()
            .post(`${API}/users`)
            .set(auth())
            .send(user)
            .expect('Content-Type', /application\/json/)
            .expect(201);

        expect(res.body).to.include(user);
        expect(res.body.id).to.be.a('number');
        id = res.body.id;
    });

    it('POST /users з тим самим email повертає 422', async () => {
        const res = await api().post(`${API}/users`).set(auth()).send(user).expect(422);
        expect(res.body).to.deep.include({ field: 'email', message: 'has already been taken' });
    });

    it('POST /users з порожніми полями повертає 422 з переліком помилок', async () => {
        const res = await api().post(`${API}/users`).set(auth()).send({}).expect(422);
        const fields = res.body.map((e) => e.field);
        expect(fields).to.include.members(['email', 'name', 'gender', 'status']);
        // для gender GoREST додає підказку: "can't be blank, can be male of female"
        for (const e of res.body) expect(e.message).to.match(/^can't be blank/);
    });

    it('GET /users/:id повертає створеного користувача', async () => {
        const res = await api().get(`${API}/users/${id}`).set(auth()).expect(200);
        expect(res.body).to.deep.equal({ id, ...user });
    });

    it('PUT /users/:id оновлює всі поля', async () => {
        const changes = { name: 'Lab Six Updated', email: uniqueEmail(), gender: 'female', status: 'inactive' };
        const res = await api().put(`${API}/users/${id}`).set(auth()).send(changes).expect(200);
        expect(res.body).to.deep.equal({ id, ...changes });
        Object.assign(user, changes);
    });

    it('PATCH /users/:id змінює лише передане поле', async () => {
        const res = await api().patch(`${API}/users/${id}`).set(auth()).send({ status: 'active' }).expect(200);
        expect(res.body).to.deep.equal({ id, ...user, status: 'active' });
        user.status = 'active';
    });

    it('POST /users/:id/posts створює пост користувача', async () => {
        const post = { title: 'Lab 6 post', body: 'Created by Supertest' };
        const res = await api().post(`${API}/users/${id}/posts`).set(auth()).send(post).expect(201);
        expect(res.body).to.include({ ...post, user_id: id });

        const list = await api().get(`${API}/users/${id}/posts`).set(auth()).expect(200);
        expect(list.body.map((p) => p.id)).to.include(res.body.id);
    });

    it('POST /users/:id/todos з неправильним status повертає 422', async () => {
        const res = await api()
            .post(`${API}/users/${id}/todos`)
            .set(auth())
            .send({ title: 'Todo', due_on: '2027-01-01T00:00:00.000+05:30', status: 'unknown' })
            .expect(422);
        expect(res.body.map((e) => e.field)).to.include('status');
    });

    it('DELETE /users/:id видаляє користувача (204)', async () => {
        const res = await api().delete(`${API}/users/${id}`).set(auth()).expect(204);
        expect(res.body).to.deep.equal({});
    });

    it('GET /users/:id після видалення повертає 404', async () => {
        await api().get(`${API}/users/${id}`).set(auth()).expect(404);
        id = undefined;
    });
});
