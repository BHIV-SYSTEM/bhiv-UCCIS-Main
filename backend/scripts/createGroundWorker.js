
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
const User = require("../models/User");

const EMAIL = "groundworker@uccis.in";
const NAME = "UCCIS Ground Worker";
const ROLE = "ground_worker";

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
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from backend .env");
    }

    console.log("==================================");
    console.log("UCCIS GROUND WORKER ACCOUNT SETUP");
    console.log("==================================");
    console.log("Email:", EMAIL);
    console.log("Role:", ROLE);

    const password = await ask("Enter a NEW password: ");
    const confirm = await ask("Confirm password: ");

    if (password !== confirm) {
      throw new Error("Passwords do not match.");
    }

    if (password.length < 12) {
      throw new Error("Password must contain at least 12 characters.");
    }

    console.log("\nConnecting to MongoDB Atlas...");

    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
    });

    console.log("MongoDB connected successfully.");
    console.log("Database:", mongoose.connection.name);

    const existingUser = await User.findOne({
      email: EMAIL,
    }).select("+password");

    if (existingUser) {
      throw new Error(
        "Ground Worker account already exists. No existing account was changed."
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      name: NAME,
      email: EMAIL,
      password: hashedPassword,
      role: ROLE,
    });

    const verifyUser = await User.findById(newUser._id)
      .select("+password");

    if (!verifyUser) {
      throw new Error("Account verification failed.");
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
    console.log("GROUND WORKER CREATED SUCCESSFULLY");
    console.log("==================================");
    console.log("Email:", verifyUser.email);
    console.log("Role:", verifyUser.role);
    console.log("Password verification: SUCCESS");
    console.log("Database:", mongoose.connection.name);

  } catch (error) {
    console.error("\nSETUP ERROR:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log("MongoDB connection closed.");
    }
  }
}

main();
