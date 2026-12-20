import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "../src/lib/db.js";

const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.SUPER_ADMIN_PASSWORD;

if (!email || !password) {
    throw new Error(
        "SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD are required."
    );
}

if (password.length < 8) {
    throw new Error("SUPER_ADMIN_PASSWORD must be at least 8 characters.");
}

try {
    await connectDB();

    const users = mongoose.connection.collection("users");

    const passwordHash = await bcrypt.hash(password, 12);

    await users.updateOne(
        { email },
        {
            $set: {
                role: "SUPER_ADMIN",
                active: true,
                updatedAt: new Date(),
            },
            $setOnInsert: {
                name: "Tably Super Admin",
                email,
                passwordHash,
                role: "SUPER_ADMIN",
                active: true,
                qrLimit: 0,
                qrUsed: 0,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
        },
        { upsert: true }
    );

    console.log(`Super Admin ready: ${email}`);
} catch (error) {
    console.error("Super Admin seed error:", error.message);
    process.exitCode = 1;
} finally {
    await mongoose.disconnect();
}
