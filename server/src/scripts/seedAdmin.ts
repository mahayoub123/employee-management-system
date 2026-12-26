import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import connectDB from "../config/db.js";
import User from "../models/User.js";

const seedAdmin = async (): Promise<void> => {
  try {
    const name = process.env.ADMIN_NAME;
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!name || !email || !password) {
      throw new Error("Admin environment variables are missing");
    }

    if (password.length < 12) {
      throw new Error("Admin password must be at least 12 characters");
    }

    await connectDB();

    const existingAdmin = await User.findOne({ email });

    if (existingAdmin && existingAdmin.role !== "admin") {
      throw new Error("This email already belongs to a non-admin user");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    if (existingAdmin) {
      existingAdmin.name = name;
      existingAdmin.password = hashedPassword;

      await existingAdmin.save();

      console.log("Admin account updated successfully");
    } else {
      await User.create({
        name,
        email,
        password: hashedPassword,
        role: "admin",
      });

      console.log("Admin account created successfully");
    }
  } catch (error) {
    console.error("Admin Seed Error:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

await seedAdmin();
