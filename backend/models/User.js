const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = mongoose.Schema(
  {
    parentId: {
      type: mongoose.Schema.Types.ObjectId,
      // required: true, // Optional for SuperAdmin?
      ref: "User",
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    firstName: {
      type: String,
      required: true,
    },
    lastName: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
    },
    type: {
      type: String,
      enum: [
        "customer",
        "agent",
        "admin",
        "staff",
        "manager",
        "workshop",
        "owner",
        "superadmin",
      ],
      required: true,
    },
    role: {
      type: String,
      enum: ["manager", "observer", "operator", "customer"],
      required: function () {
        // Role is required for non-admin user types
        return !["superadmin", "owner", "admin"].includes(this.type);
      },
    },
    status: {
      type: String,
      default: "active",
    },
    // Embedded Customer Profile
    customer: {
      customerId: String,
      dob: Date,
      gender: String,
      bloodGroup: String,
      address: {
        street: String,
        city: String,
        state: String,
        country: String,
        zip: String,
      },
      company: String,
      taxNumber: String,
    },
    // Embedded Agent Profile
    agent: {
      agentId: String,
      company: String,
      commissionRate: Number,
      taxNumber: String,
      licenseNo: String,
    },
    roles: [String],
    permissions: [String],
    subscription: {
      planId: mongoose.Schema.Types.ObjectId,
      startsAt: Date,
      expiresAt: Date,
      status: String,
    },
  },
  {
    timestamps: true,
  },
);

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model("User", userSchema);
module.exports = User;
