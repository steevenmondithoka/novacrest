import mongoose from "mongoose";
mongoose.set("strictQuery", true);
mongoose.set("bufferCommands", false);
export async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
    });
    console.log("MongoDB connected");
  } catch (e) {
    console.error("MongoDB connection failed:", e.message);
    process.exit(1);
  }
  mongoose.connection.on("disconnected", () =>
    console.error("MongoDB disconnected"),
  );
}
