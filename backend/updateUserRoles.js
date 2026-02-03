const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const updateUserRoles = async () => {
  try {
    // Update all users that have type 'staff' but no role field
    const staffUsers = await User.find({
      type: { $in: ["staff", "manager"] },
      $or: [{ role: { $exists: false } }, { role: null }, { role: "" }],
    });

    console.log(`Found ${staffUsers.length} staff users without roles`);

    for (const user of staffUsers) {
      // Assign default role based on email or name, or set as operator by default
      let role = "operator";

      const email = user.email.toLowerCase();
      if (email.includes("manager") || user.type === "manager") {
        role = "manager";
      } else if (email.includes("observer")) {
        role = "observer";
      } else if (email.includes("operator")) {
        role = "operator";
      }

      user.role = role;
      await user.save();
      console.log(`Updated ${user.email} with role: ${role}`);
    }

    // Update customer users
    const customerUsers = await User.find({
      type: "customer",
      $or: [{ role: { $exists: false } }, { role: null }, { role: "" }],
    });

    console.log(`Found ${customerUsers.length} customer users without roles`);

    for (const user of customerUsers) {
      user.role = "customer";
      await user.save();
      console.log(`Updated ${user.email} with role: customer`);
    }

    console.log("\nRole update completed successfully!");
    process.exit();
  } catch (error) {
    console.error(`Error: ${error}`);
    process.exit(1);
  }
};

updateUserRoles();
