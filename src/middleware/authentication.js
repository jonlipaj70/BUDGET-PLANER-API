import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

export const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                return res.status(401).json({ message: 'Perdoruesi i ketij token-i nuk ekziston me!' });
            }

            return next();
        } catch (error) {
            return res.status(401).json({ message: 'Jo i autorizuar, token i pavlefshem!' });
        }
    }

    return res.status(401).json({ message: 'Jo i autorizuar, token mungon!' });
};
