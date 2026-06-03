import mongoose from 'mongoose';

const accountSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Llogaria duhet ti takoje nje perdoruesi']
    },
    name: {
        type: String,
        required: [true, 'Ju lutem vendosni emrin e llogarise'],
        trim: true
    },
    type: {
        type: String,
        required: true,
        enum: ['cash', 'bank', 'credit_card', 'checking', 'other'],
        default: 'cash'
    },
    balance: {
        type: Number,
        required: [true, 'Ju lutem jepni balancen fillestare te llogarise'],
        default: 0
    }
}, {
    timestamps: true
});

accountSchema.index({ user: 1, name: 1 }, { unique: true });

const Account = mongoose.model('Account', accountSchema);
export default Account;
