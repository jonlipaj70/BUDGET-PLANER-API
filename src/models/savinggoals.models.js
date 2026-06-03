import mongoose from 'mongoose';

const savingGoalSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Objektivi i kursimit duhet ti takoje nje perdoruesi']
    },
    name: {
        type: String,
        required: [true, 'Ju lutem jepni nje emer per objektivin'],
        trim: true
    },
    targetAmount: {
        type: Number,
        required: [true, 'Ju lutem jepni shumen qe synoni ta arrini']
    },
    currentAmount: {
        type: Number,
        default: 0
    },
    dueDate: {
        type: Date
    }
}, {
    timestamps: true
});

const SavingGoal = mongoose.model('SavingGoal', savingGoalSchema);
export default SavingGoal;
