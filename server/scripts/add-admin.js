import "dotenv/config";
import mongoose from "mongoose";
import Admin from "../src/models/Admin.js";
import { connectDB } from "../src/config/database.js";

const [name, email, password, role = "ADMIN"] = process.argv.slice(2);
if (!name || !email || !password || password.length < 10) {
  console.error(
    'Usage: node scripts/add-admin.js "Name" email "Password (10+ chars)" [ADMIN|SUPER_ADMIN]',
  );
  process.exit(1);
}
await connectDB();
if (await Admin.exists({ email: email.toLowerCase() }))
  console.log("An admin with this email already exists.");
else {
  await Admin.create({ name, email, password, role });
  console.log(`${role} created for ${email}`);
}
await mongoose.disconnect();
