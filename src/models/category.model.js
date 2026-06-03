import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Ju lutem vendosni emrin e kategorise'],
        trim: true
    },
    type: {
        type: String,
        required: [true, 'Ju lutem vendosni tipin e kategorise'],
        enum: ['income', 'expense']
    },
    color: {
        type: String,
        default: '#000000'
    }
}, {
    timestamps: true
});

categorySchema.index({ user: 1, name: 1 }, { unique: true });

const Category = mongoose.model('Category', categorySchema);
export default Category;
