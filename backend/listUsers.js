const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const listUsers = async () => {
  try {
    const users = await User.find({}).select("-password");

    console.log("\n=== ALL USERS IN DATABASE ===\n");

    if (users.length === 0) {
      console.log("No users found in database.");
      console.log('\nRun "node seeder.js" to create test users.');
    } else {
      users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.firstName} ${user.lastName}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Type: ${user.type}`);
        console.log(`   Role: ${user.role || "NOT SET"}`);
        console.log(`   Status: ${user.status}`);
        console.log("");
      });

      console.log(`Total users: ${users.length}\n`);
    }

    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

listUsers();
