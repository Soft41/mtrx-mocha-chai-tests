const request = require('supertest');

const BASE_URL = 'https://gorest.co.in';
const API = '/public/v2';
const TOKEN = process.env.GOREST_TOKEN;

const api = () => request(BASE_URL);
const auth = () => ({ Authorization: `Bearer ${TOKEN}` });

// GoREST вимагає унікальний email для кожного користувача
const uniqueEmail = () =>
    `lab6.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.com`;

module.exports = { api, auth, API, TOKEN, uniqueEmail };
