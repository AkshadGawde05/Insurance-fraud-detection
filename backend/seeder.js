const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const importData = async () => {
  try {
    await User.deleteMany();

    const adminUser = await User.create({
      firstName: "Super",
      lastName: "Admin",
      email: "admin@safetyfirst.com",
      password: "password123",
      type: "admin",
      status: "active",
    });

    // Set parentId to self for the root admin
    adminUser.parentId = adminUser._id;
    await adminUser.save();

    // Create a Manager user
    const managerUser = await User.create({
      firstName: "John",
      lastName: "Manager",
      email: "manager@safetyfirst.com",
      password: "password123",
      type: "staff",
      role: "manager",
      status: "active",
      parentId: adminUser._id,
    });

    // Create an Observer user
    const observerUser = await User.create({
      firstName: "Jane",
      lastName: "Observer",
      email: "observer@safetyfirst.com",
      password: "password123",
      type: "staff",
      role: "observer",
      status: "active",
      parentId: adminUser._id,
    });

    // Create an Operator user
    const operatorUser = await User.create({
      firstName: "Mike",
      lastName: "Operator",
      email: "operator@safetyfirst.com",
      password: "password123",
      type: "staff",
      role: "operator",
      status: "active",
      parentId: adminUser._id,
    });

    // Create a Customer user
    const customerUser = await User.create({
      firstName: "Sarah",
      lastName: "Customer",
      email: "customer@safetyfirst.com",
      password: "password123",
      type: "customer",
      role: "customer",
      status: "active",
      parentId: adminUser._id,
    });

    console.log("Data Imported!");
    console.log("Users created:");
    console.log("1. Admin: admin@safetyfirst.com / password123");
    console.log("2. Manager: manager@safetyfirst.com / password123");
    console.log("3. Observer: observer@safetyfirst.com / password123");
    console.log("4. Operator: operator@safetyfirst.com / password123");
    console.log("5. Customer: customer@safetyfirst.com / password123");
    process.exit();
  } catch (error) {
    console.error(`${error}`);
    process.exit(1);
  }
};

if (process.argv[2] === "-d") {
  // destroyData();
} else {
  importData();
}
