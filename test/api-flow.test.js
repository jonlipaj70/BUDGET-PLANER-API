import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import mongoose from 'mongoose';
import app from '../src/app.js';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

const TEST_MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/budget_planner_api_tests';
let server;
let baseUrl;

before(async () => {
    await mongoose.connect(TEST_MONGO_URI);
    await mongoose.connection.dropDatabase();

    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));

    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
    if (mongoose.connection.readyState === 1) {
        await mongoose.connection.dropDatabase();
        await mongoose.disconnect();
    }

    if (server) {
        await new Promise((resolve) => server.close(resolve));
    }
});

const request = async (path, { method = 'GET', token, body } = {}) => {
    const response = await fetch(`${baseUrl}${path}`, {
        method,
        headers: {
            ...(body ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        ...(body ? { body: JSON.stringify(body) } : {})
    });
    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    return {
        status: response.status,
        body: data
    };
};

const registerAndLogin = async (email) => {
    const password = 'password123';
    const registerResponse = await request('/api/users/register', {
        method: 'POST',
        body: {
            name: 'Test User',
            email,
            password
        }
    });

    assert.equal(registerResponse.status, 201);

    const loginResponse = await request('/api/users/login', {
        method: 'POST',
        body: {
            email,
            password
        }
    });

    assert.equal(loginResponse.status, 200);
    assert.equal(Boolean(loginResponse.body.token), true);

    return {
        userId: loginResponse.body.id,
        token: loginResponse.body.token
    };
};

test('authentication, ownership and CRUD endpoints work together', async () => {
    const timestamp = Date.now();
    const userOne = await registerAndLogin(`owner-${timestamp}@example.com`);
    const userTwo = await registerAndLogin(`other-${timestamp}@example.com`);

    const unauthorized = await request('/api/categories');
    assert.equal(unauthorized.status, 401);

    const profileUpdate = await request('/api/users/me', {
        method: 'PUT',
        token: userOne.token,
        body: { name: 'Updated Owner' }
    });
    assert.equal(profileUpdate.status, 200);
    assert.equal(profileUpdate.body.name, 'Updated Owner');

    const invalidCategory = await request('/api/categories', {
        method: 'POST',
        token: userOne.token,
        body: { type: 'expense' }
    });
    assert.equal(invalidCategory.status, 400);

    const category = await request('/api/categories', {
        method: 'POST',
        token: userOne.token,
        body: {
            name: 'Food',
            type: 'expense',
            color: '#ff0000'
        }
    });
    assert.equal(category.status, 201);

    const otherCategory = await request('/api/categories', {
        method: 'POST',
        token: userTwo.token,
        body: {
            name: 'Private',
            type: 'expense'
        }
    });
    assert.equal(otherCategory.status, 201);

    const hiddenCategory = await request(`/api/categories/${otherCategory.body.category._id}`, {
        token: userOne.token
    });
    assert.equal(hiddenCategory.status, 404);

    const updatedCategory = await request(`/api/categories/${category.body.category._id}`, {
        method: 'PUT',
        token: userOne.token,
        body: {
            name: 'Groceries',
            color: '#00ff00'
        }
    });
    assert.equal(updatedCategory.status, 200);
    assert.equal(updatedCategory.body.category.name, 'Groceries');

    const account = await request('/api/accounts', {
        method: 'POST',
        token: userOne.token,
        body: {
            name: 'Main bank',
            type: 'bank',
            balance: 100
        }
    });
    assert.equal(account.status, 201);

    const forbiddenTransaction = await request('/api/transactions', {
        method: 'POST',
        token: userOne.token,
        body: {
            account: account.body.account._id,
            category: otherCategory.body.category._id,
            amount: 20,
            type: 'expense'
        }
    });
    assert.equal(forbiddenTransaction.status, 404);

    const transaction = await request('/api/transactions', {
        method: 'POST',
        token: userOne.token,
        body: {
            account: account.body.account._id,
            category: category.body.category._id,
            amount: 40,
            type: 'expense',
            description: 'Lunch'
        }
    });
    assert.equal(transaction.status, 201);
    assert.equal(transaction.body.newBalance, 60);

    const transactionById = await request(`/api/transactions/${transaction.body.transaction._id}`, {
        token: userOne.token
    });
    assert.equal(transactionById.status, 200);

    const updatedTransaction = await request(`/api/transactions/${transaction.body.transaction._id}`, {
        method: 'PUT',
        token: userOne.token,
        body: {
            amount: 10,
            type: 'income'
        }
    });
    assert.equal(updatedTransaction.status, 200);
    assert.equal(updatedTransaction.body.newBalance, 110);

    const deletedTransaction = await request(`/api/transactions/${transaction.body.transaction._id}`, {
        method: 'DELETE',
        token: userOne.token
    });
    assert.equal(deletedTransaction.status, 200);
    assert.equal(deletedTransaction.body.newBalance, 100);

    const deletedCategory = await request(`/api/categories/${category.body.category._id}`, {
        method: 'DELETE',
        token: userOne.token
    });
    assert.equal(deletedCategory.status, 200);
});
