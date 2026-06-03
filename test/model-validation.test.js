import assert from 'node:assert/strict';
import test from 'node:test';
import mongoose from 'mongoose';

import Account from '../src/models/account.model.js';
import Category from '../src/models/category.model.js';
import User from '../src/models/user.model.js';

test('user model creates an ObjectId automatically', () => {
    const user = new User({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
    });

    const error = user.validateSync();

    assert.equal(error, undefined);
    assert.equal(user._id instanceof mongoose.Types.ObjectId, true);
});

test('category model requires a user reference', () => {
    const category = new Category({
        name: 'Food',
        type: 'expense'
    });

    const error = category.validateSync();

    assert.match(error.message, /user: Path `user` is required/);
});

test('category and account models accept ObjectId user references', () => {
    const userId = new mongoose.Types.ObjectId();
    const category = new Category({
        user: userId,
        name: 'Salary',
        type: 'income'
    });
    const account = new Account({
        user: userId,
        name: 'Main bank',
        type: 'bank',
        balance: 100
    });

    assert.equal(category.validateSync(), undefined);
    assert.equal(account.validateSync(), undefined);
});
