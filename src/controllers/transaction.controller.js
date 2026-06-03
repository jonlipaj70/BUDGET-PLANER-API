import Transaction from '../models/transaction.model.js';
import Account from '../models/account.model.js';
import Category from '../models/category.model.js';

const signedAmount = (type, amount) => {
    return type === 'income' ? Number(amount) : -Number(amount);
};

const updateAccountBalance = async (accountId, user, delta) => {
    return Account.findOneAndUpdate(
        { _id: accountId, user },
        { $inc: { balance: delta } },
        { returnDocument: 'after' }
    );
};

export const createTransaction = async (req, res) => {
    try {
        const { account, category, amount, type, description, date } = req.body;
        const user = req.user._id;
        const accountDoc = await Account.findOne({ _id: account, user });

        if (!accountDoc) {
            return res.status(404).json({ message: 'Llogaria nuk u gjet ose nuk ju takon juve!' });
        }

        const categoryDoc = await Category.findOne({ _id: category, user });

        if (!categoryDoc) {
            return res.status(404).json({ message: 'Kategoria nuk u gjet ose nuk ju takon juve!' });
        }

        const transaction = await Transaction.create({
            user,
            account,
            category,
            amount,
            type,
            description,
            date
        });
        const updatedAccount = await updateAccountBalance(account, user, signedAmount(type, amount));

        res.status(201).json({
            message: 'Transaksioni u krye me sukses dhe balanca u perditesua!',
            transaction,
            newBalance: updatedAccount.balance
        });
    } catch (error) {
        res.status(500).json({ message: 'Gabim ne server', error: error.message });
    }
};

export const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({ user: req.user._id })
            .populate('category', 'name type')
            .populate('account', 'name type')
            .sort({ date: -1 });

        res.status(200).json(transactions);
    } catch (error) {
        res.status(500).json({ message: 'Gabim ne server', error: error.message });
    }
};

export const getTransactionById = async (req, res) => {
    try {
        const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user._id })
            .populate('category', 'name type')
            .populate('account', 'name type');

        if (!transaction) {
            return res.status(404).json({ message: 'Transaksioni nuk u gjet!' });
        }

        res.status(200).json(transaction);
    } catch (error) {
        res.status(500).json({ message: 'Gabim ne server', error: error.message });
    }
};

export const updateTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user._id });

        if (!transaction) {
            return res.status(404).json({ message: 'Transaksioni nuk u gjet!' });
        }

        const nextAccount = req.body.account || transaction.account;
        const nextCategory = req.body.category || transaction.category;
        const nextAmount = req.body.amount !== undefined ? Number(req.body.amount) : transaction.amount;
        const nextType = req.body.type || transaction.type;

        const accountDoc = await Account.findOne({ _id: nextAccount, user: req.user._id });

        if (!accountDoc) {
            return res.status(404).json({ message: 'Llogaria nuk u gjet ose nuk ju takon juve!' });
        }

        const categoryDoc = await Category.findOne({ _id: nextCategory, user: req.user._id });

        if (!categoryDoc) {
            return res.status(404).json({ message: 'Kategoria nuk u gjet ose nuk ju takon juve!' });
        }

        const oldSignedAmount = signedAmount(transaction.type, transaction.amount);
        const nextSignedAmount = signedAmount(nextType, nextAmount);

        if (String(transaction.account) === String(nextAccount)) {
            await updateAccountBalance(nextAccount, req.user._id, nextSignedAmount - oldSignedAmount);
        } else {
            await updateAccountBalance(transaction.account, req.user._id, -oldSignedAmount);
            await updateAccountBalance(nextAccount, req.user._id, nextSignedAmount);
        }

        transaction.account = nextAccount;
        transaction.category = nextCategory;
        transaction.amount = nextAmount;
        transaction.type = nextType;
        transaction.description = req.body.description !== undefined ? req.body.description : transaction.description;
        transaction.date = req.body.date || transaction.date;

        await transaction.save();

        const updatedAccount = await Account.findOne({ _id: nextAccount, user: req.user._id });

        res.status(200).json({
            message: 'Transaksioni u perditesua me sukses!',
            transaction,
            newBalance: updatedAccount.balance
        });
    } catch (error) {
        res.status(500).json({ message: 'Gabim ne server', error: error.message });
    }
};

export const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findOne({ _id: req.params.id, user: req.user._id });

        if (!transaction) {
            return res.status(404).json({ message: 'Transaksioni nuk u gjet!' });
        }

        const updatedAccount = await updateAccountBalance(
            transaction.account,
            req.user._id,
            -signedAmount(transaction.type, transaction.amount)
        );

        await transaction.deleteOne();

        res.status(200).json({
            message: 'Transaksioni u fshi me sukses!',
            newBalance: updatedAccount.balance
        });
    } catch (error) {
        res.status(500).json({ message: 'Gabim ne server', error: error.message });
    }
};
