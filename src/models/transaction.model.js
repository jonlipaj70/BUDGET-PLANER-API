import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Transaksioni duhet ti takoje nje perdoruesi']
    },
    account: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Account',
        required: [true, 'Ju lutem percaktoni llojin e llogarise']
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: [true, 'Ju lutem percaktoni kategorine']
    },
    amount: {
        type: Number,
        required: [true, 'Ju lutem jepni vleren e transaksionit']
    },
    type: {
        type: String,
        required: true,
        enum: ['income', 'expense']
    },
    description: {
        type: String,
        trim: true
    },
    date: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const Transaction = mongoose.model('Transaction', transactionSchema);
export default Transaction;
