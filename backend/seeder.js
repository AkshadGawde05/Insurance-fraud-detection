const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

const importData = async () => {
    try {
        await User.deleteMany();

        const adminUser = await User.create({
            firstName: 'Super',
            lastName: 'Admin',
            email: 'admin@safetyfirst.com',
            password: 'password123',
            type: 'admin',
            status: 'active'
        });

        // Set parentId to self for the root admin
        adminUser.parentId = adminUser._id;
        await adminUser.save();

        console.log('Data Imported!');
        process.exit();
    } catch (error) {
        console.error(`${error}`);
        process.exit(1);
    }
};

if (process.argv[2] === '-d') {
    // destroyData();
} else {
    importData();
}
