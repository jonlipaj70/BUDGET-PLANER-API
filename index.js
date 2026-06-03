import dotenv from 'dotenv';
import connectDB from './src/config/database.js';
import app from './src/app.js';

dotenv.config();

const PORT = process.env.PORT || 3000;
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Serveri eshte aktivizuar ne portin: ${PORT}`);
    });
});
