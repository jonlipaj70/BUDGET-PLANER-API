import Category from '../models/category.model.js';

export const createCategory = async (req, res) => {
    try {
        const { name, type, color } = req.body;
        const user = req.user._id;
        const categoryExists = await Category.findOne({ user, name });

        if (categoryExists) {
            return res.status(400).json({ message: 'Kategoria me kete emer ekziston!' });
        }

        const category = await Category.create({
            user,
            name,
            type,
            color
        });

        res.status(201).json({
            message: 'Kategoria u krijua me sukses!',
            category
        });
    } catch (error) {
        res.status(500).json({ message: 'Gabim ne server', error: error.message });
    }
};

export const getCategories = async (req, res) => {
    try {
        const categories = await Category.find({ user: req.user._id });
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ message: 'Gabim ne server', error: error.message });
    }
};

export const getCategoryById = async (req, res) => {
    try {
        const category = await Category.findOne({ _id: req.params.id, user: req.user._id });

        if (!category) {
            return res.status(404).json({ message: 'Kategoria nuk u gjet!' });
        }

        res.status(200).json(category);
    } catch (error) {
        res.status(500).json({ message: 'Gabim ne server', error: error.message });
    }
};

export const updateCategory = async (req, res) => {
    try {
        const { name, type, color } = req.body;
        const category = await Category.findOne({ _id: req.params.id, user: req.user._id });

        if (!category) {
            return res.status(404).json({ message: 'Kategoria nuk u gjet!' });
        }

        if (name && name !== category.name) {
            const categoryExists = await Category.findOne({
                user: req.user._id,
                name,
                _id: { $ne: category._id }
            });

            if (categoryExists) {
                return res.status(400).json({ message: 'Kategoria me kete emer ekziston!' });
            }
        }

        category.name = name || category.name;
        category.type = type || category.type;
        category.color = color || category.color;

        await category.save();

        res.status(200).json({
            message: 'Kategoria u perditesua me sukses!',
            category
        });
    } catch (error) {
        res.status(500).json({ message: 'Gabim ne server', error: error.message });
    }
};

export const deleteCategory = async (req, res) => {
    try {
        const category = await Category.findOneAndDelete({ _id: req.params.id, user: req.user._id });

        if (!category) {
            return res.status(404).json({ message: 'Kategoria nuk u gjet!' });
        }

        res.status(200).json({ message: 'Kategoria u fshi me sukses!' });
    } catch (error) {
        res.status(500).json({ message: 'Gabim ne server', error: error.message });
    }
};
