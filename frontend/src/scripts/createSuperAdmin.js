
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
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing.");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing.");
    }

    console.log("UCCIS SUPER ADMIN ACCOUNT SETUP");
    console.log("Email:", EMAIL);
    console.log("Role:", ROLE);

    const password = await ask(
      "Enter new password (input will be visible): "
    );

    const confirm = await ask(
      "Confirm password: "
    );

    if (password !== confirm) {
      throw new Error("Passwords do not match.");
    }

    if (password.length < 12) {
      throw new Error(
        "Password must contain at least 12 characters."
      );
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB database:", mongoose.connection.name);

    const hashedPassword = await bcrypt.hash(password, 12);

    const existingUser = await User.findOne({
      email: EMAIL,
    }).select("+password");

    if (existingUser) {
      existingUser.name = NAME;
      existingUser.role = ROLE;
      existingUser.password = hashedPassword;

      await existingUser.save();

      console.log("Existing account updated successfully.");
    } else {
      await User.create({
        name: NAME,
        email: EMAIL,
        password: hashedPassword,
        role: ROLE,
      });

      console.log("New Super Admin account created successfully.");
    }

    const verifyUser = await User.findOne({
      email: EMAIL,
    }).select("+password");

    const passwordValid = await bcrypt.compare(
      password,
      verifyUser.password
    );

    if (!passwordValid || verifyUser.role !== ROLE) {
      throw new Error("Account verification failed.");
    }

    console.log("--------------------------------");
    console.log("SUPER ADMIN VERIFIED");
    console.log("Email:", verifyUser.email);
    console.log("Role:", verifyUser.role);
    console.log("Password verification: SUCCESS");
    console.log("--------------------------------");

  } catch (error) {
    console.error("SETUP ERROR:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

main();
