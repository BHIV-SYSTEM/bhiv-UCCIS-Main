// =====================================================
// UCCIS - ADMIN ACCOUNT CREATION SCRIPT
// =====================================================

// Load DNS first
const dns = require("dns");

// Fix MongoDB Atlas SRV DNS resolution
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Load environment variables
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");

// =====================================================
// CREATE ADMIN ACCOUNT
// =====================================================

async function createAdmin() {
  let connected = false;

  try {
    console.log("Starting UCCIS admin setup...");

    // Check MongoDB configuration
    if (!process.env.MONGO_URI) {
      throw new Error(
        "MONGO_URI is missing from backend .env"
      );
    }

    // Check admin password
    const password = process.env.UCCIS_ADMIN_PASSWORD;

    if (!password || password.length < 8) {
      throw new Error(
        "Set UCCIS_ADMIN_PASSWORD in backend .env (minimum 8 characters)."
      );
    }

    // Connect to MongoDB Atlas
    console.log("Connecting to MongoDB Atlas...");

    await mongoose.connect(process.env.MONGO_URI);

    connected = true;

    console.log("MongoDB connected successfully.");

    // Admin account details
    const email = "admin@uccis.gov.in";
    const name = "UCCIS Administrator";

    // Check existing admin account
    const existingUser = await User.findOne({
      email: email.toLowerCase()
    });

    // Hash password
    const hashedPassword = await bcrypt.hash(
      password,
      12
    );

    if (existingUser) {
      // Update existing admin
      existingUser.password = hashedPassword;
      existingUser.role = "admin";
      existingUser.name = name;

      await existingUser.save();

      console.log("Existing admin account updated.");

    } else {
      // Create new admin
      await User.create({
        name: name,
        email: email.toLowerCase(),
        password: hashedPassword,
        role: "admin"
      });

      console.log("Admin account created successfully.");
    }

    console.log("-----------------------------------");
    console.log("UCCIS ADMIN SETUP COMPLETED");
    console.log("-----------------------------------");
    console.log("Admin email:", email);
    console.log("Admin role: admin");
    console.log(
      "Password: Use the value configured in UCCIS_ADMIN_PASSWORD."
    );
    console.log("-----------------------------------");

  } catch (error) {
    console.error("-----------------------------------");
    console.error("ADMIN SETUP FAILED");
    console.error("-----------------------------------");
    console.error("Error:", error.message);

    process.exitCode = 1;

  } finally {
    if (connected) {
      try {
        await mongoose.disconnect();
        console.log("MongoDB connection closed.");
      } catch (disconnectError) {
        console.error(
          "MongoDB disconnect error:",
          disconnectError.message
        );
        process.exitCode = 1;
      }
    }
  }
}

// =====================================================
// EXECUTE SCRIPT
// =====================================================

createAdmin();