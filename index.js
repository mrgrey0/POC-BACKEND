const express = require("express");
const QRCode = require("qrcode");
const Product = require("./Models/Product");
const Warehouse = require("./Models/Warehouse");
const User = require("./Models/User");   // ✅ Import User model
const connectDB = require("./Database/db");
const cors = require('cors');

const app = express();
app.use(cors())
app.use(express.json());
// Optional: Custom CORS headers (only if needed)
app.use(function (req, res, next) {
    res.header("Access-Control-Allow-Origin", req.headers.origin || '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
    next();
});
const PORT = 3000;
connectDB();

app.get("/qr/:data", async (req, res) => {
  try {
    const text = req.params.data;
    const qrBuffer = await QRCode.toBuffer(text);
    res.setHeader("Content-type", "image/png");
    res.send(qrBuffer);
  } catch (err) {
    res.status(500).send("Error generating QR " + err.message);
  }
});

/* ------------------ Products ------------------ */
// Get all products
app.get("/products", async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a new product
app.post("/products", async (req, res) => {
  try {
    const { productName, productId, description, price, quantity } = req.body;
    console.log(req.body)
    const product = new Product({
      productName,
      productId,
      description,
      price,
      quantity,
    });

    // Generate QR for productId
    const qrBuffer = await QRCode.toBuffer(productId);
    const qrBase64 = `data:image/png;base64,${qrBuffer.toString("base64")}`;
    product.qrCode = qrBase64;

    await product.save();
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single product
app.get("/products/:productId", async (req, res) => {
  try {
    const product = await Product.findOne({ productId: req.params.productId });
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ------------------ Warehouse ------------------ */
// Add product to a user’s warehouse
app.post("/warehouse/:pid", async (req, res) => {
  try {
    const { username } = req.body;

    const foundUser = await User.findOne({ username });
    if (!foundUser) return res.status(404).json({ error: "User not found" });

    if (foundUser.role === "manufacturer") {
      return res
        .status(403)
        .json({ error: "Manufacturers cannot add to warehouse" });
    }

    const product = await Product.findOne({ productId: req.params.pid });
    if (!product) return res.status(404).json({ error: "Product not found" });

    const warehouseItem = new Warehouse({
      user: foundUser._id,
      product: product._id,
    });

    await warehouseItem.save();

    res.json({
      message: `Product ${req.params.pid} added to ${foundUser.username}'s warehouse`,
      warehouseItem,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get warehouse for a specific user
app.get("/warehouse/:username", async (req, res) => {
  try {
    const foundUser = await User.findOne({ username: req.params.username });
    if (!foundUser) return res.status(404).json({ error: "User not found" });

    const warehouseProducts = await Warehouse.find({ user: foundUser._id })
      .populate("product")
      .populate("user", "username role");

    res.json(warehouseProducts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ------------------ Auth ------------------ */
// Register
app.post("/register", async (req, res) => {
  try {
    const { username, password, role } = req.body;

    if (!["manufacturer", "seller", "distributor"].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ error: "Username already taken" });
    }

    const newUser = new User({ username, password, role });
    await newUser.save();

    res
      .status(201)
      .json({ message: "User registered successfully", user: newUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    console.log(req.body)

    const foundUser = await User.findOne({ username: username });
    console.log(foundUser)
    if (!foundUser) return res.status(404).json({ error: "User not found" });

    if (foundUser.password !== password) {
      return res.status(400).json({ error: "Invalid password" });
    }

    res.json({ message: "Login successful", user: foundUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ------------------ Start Server ------------------ */
app.listen(PORT, () => {
  console.log("Server is running on " + PORT);
});
