const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const claimRoutes = require("./routes/claimRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const masterRoutes = require("./routes/masterRoutes");
const policyRoutes = require("./routes/policyRoutes");
const insuranceRoutes = require("./routes/insuranceRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const templateRoutes = require("./routes/templateRoutes");
const roleRoutes = require("./routes/roleRoutes");
const reportRoutes = require("./routes/reportRoutes");
const path = require("path");

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.use("/api/users", userRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/masters", masterRoutes);
app.use("/api/policies", policyRoutes);
app.use("/api/insurances", insuranceRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/reports", reportRoutes);

// Make uploads folder static
app.use("/uploads", express.static(path.join(__dirname, "/uploads")));

// Basic route
app.get("/", (req, res) => {
  res.json({ message: "SafetyFirst Insurance API Running" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () =>
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`),
);
