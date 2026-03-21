const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());

/* ================= MONGODB ================= */

mongoose.connect("mongodb://127.0.0.1:27017/socialApp")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log(err));

/* ================= MODEL ================= */

const UserSchema = new mongoose.Schema({
  email: String,
  password: String,
  recoveryEmail: String,
  name: String,
});

const User = mongoose.model("User", UserSchema);

/* ================= REGISTER ================= */

app.post("/register", async (req, res) => {
  const { email, password, recoveryEmail } = req.body;

  try {
    const existing = await User.findOne({ email });

    if (existing) {
      return res.json({ message: "User already exists" });
    }

    const user = new User({
      email,
      password,
      recoveryEmail,
      name: email.split("@")[0],
    });

    await user.save();

    res.json({ message: "User registered successfully" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= LOGIN ================= */

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email, password });

    if (!user) {
      return res.json({ message: "Invalid credentials" });
    }

    res.json({
      message: "Login success",
      user
    });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= GET PROFILE ================= */

app.get("/user/:email", async (req, res) => {
  try {
    const user = await User.findOne({ email: req.params.email });

    if (!user) {
      return res.json({ message: "User not found" });
    }

    res.json(user);

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ================= SERVER ================= */

app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});