const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    // Replace <username>, <password>, <cluster>, <dbname> with your Atlas details
    await mongoose.connect("mongodb+srv://admin:admin@cluster0.xtkytkz.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0", {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("✅ MongoDB Atlas Connected");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;