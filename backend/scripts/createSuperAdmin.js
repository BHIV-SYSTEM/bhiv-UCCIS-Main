
const dns = require("node:dns");

// Fix MongoDB Atlas SRV DNS resolution
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("../models/User");

const EMAIL = "superad@gmail.com";
const NAME = "UCCIS Super Admin";
const ROLE = "super_admin";

function ask(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function main() {
  try {
    console.log("==================================");
    console.log("UCCIS SUPER ADMIN ACCOUNT SETUP");
    console.log("==================================");

    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from backend .env");
    }

    console.log("Email:", EMAIL);
    console.log("Role:", ROLE);

    // Check Node.js DNS resolution
    console.log("\nChecking MongoDB Atlas DNS...");

    const records = await new Promise((resolve, reject) => {
      dns.resolveSrv(
        "_mongodb._tcp.cluster0.fc4me8o.mongodb.net",
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
    });

    console.log("DNS SUCCESS. MongoDB servers found:", records.length);

    // Get password
    const password = await ask("\nEnter a NEW password: ");
    const confirm = await ask("Confirm password: ");

    if (password !== confirm) {
      throw new Error("Passwords do not match.");
    }

    if (password.length < 12) {
      throw new Error("Password must contain at least 12 characters.");
    }

    // Connect to MongoDB
    console.log("\nConnecting to MongoDB Atlas...");

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
    });

    console.log("MongoDB connected successfully.");
    console.log("Database:", mongoose.connection.name);

    // Check whether account already exists
    const existingUser = await User.findOne({
      email: EMAIL,
    }).select("+password");

    if (existingUser) {
      throw new Error(
        "Account already exists. No existing account was changed."
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create account
    const newUser = await User.create({
      name: NAME,
      email: EMAIL,
      password: hashedPassword,
      role: ROLE,
    });

    // Verify account
    const verifyUser = await User.findById(newUser._id)
      .select("+password");

    if (!verifyUser) {
      throw new Error("Account verification failed: user not found.");
    }

    const passwordValid = await bcrypt.compare(
      password,
      verifyUser.password
    );

    if (
      !passwordValid ||
      verifyUser.role !== ROLE ||
      verifyUser.email !== EMAIL
    ) {
      throw new Error("Account verification failed.");
    }

    console.log("\n==================================");
    console.log("SUPER ADMIN CREATED SUCCESSFULLY");
    console.log("==================================");
    console.log("Email:", verifyUser.email);
    console.log("Role:", verifyUser.role);
    console.log("Password verification: SUCCESS");
    console.log("MongoDB database:", mongoose.connection.name);
    console.log("==================================");

  } catch (error) {
    console.error("\nSETUP ERROR:", error.message);

    if (error.code === "ECONNREFUSED" && error.syscall === "querySrv") {
      console.error(
        "DNS is still refusing the MongoDB Atlas SRV lookup."
      );
    }

    if (error.code === 11000) {
      console.error(
        "A user with this email or another unique field already exists."
      );
    }

    process.exitCode = 1;

  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log("\nMongoDB connection closed.");
    }
  }
}

main();
