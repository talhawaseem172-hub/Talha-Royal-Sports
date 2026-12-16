
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const { rateLimit } = require("express-rate-limit");

const supabase = require("../supabase");

const router = express.Router();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
});

const pendingUsers = new Map();

const OTP_EXPIRY = 5 * 60 * 1000;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

const generateOTP = () =>
  crypto.randomInt(100000, 1000000).toString();

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// STEP 1: Send registration OTP
router.post("/register/send-otp", authLimiter, async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid registration details.",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (
      !cleanName ||
      cleanName.length > 60 ||
      !emailRegex.test(cleanEmail) ||
      cleanPhone.length < 7 ||
      cleanPhone.length > 20 ||
      password.length < 8 ||
      password.length > 72
    ) {
      return res.status(400).json({
        success: false,
        message: "Please check your registration details. Password must be at least 8 characters.",
      });
    }

    const { data: existingUser, error: lookupError } = await supabase
      .from("app_users")
      .select("id")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (lookupError) {
      throw lookupError;
    }

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const otp = generateOTP();

    await transporter.sendMail({
      from: `"ROYAL MOTORS" <${process.env.SMTP_EMAIL}>`,
      to: cleanEmail,
      subject: "ROYAL MOTORS - Customer Registration OTP",
      text: `Your registration verification code is ${otp}. It expires in 5 minutes. Do not share this code.`,
    });

    pendingUsers.set(cleanEmail, {
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      password_hash: hashedPassword,
      otp,
      expiresAt: Date.now() + OTP_EXPIRY,
      attempts: 0,
    });

    return res.status(200).json({
      success: true,
      message: "Registration OTP sent successfully.",
    });

  } catch (error) {
    console.error("Registration OTP Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to send registration OTP.",
    });
  }
});

// STEP 2: Verify OTP and create account
router.post("/register/verify-otp", authLimiter, async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const otp = String(req.body.otp || "").trim();

    if (!emailRegex.test(email) || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email or OTP.",
      });
    }

    const pending = pendingUsers.get(email);

    if (!pending) {
      return res.status(400).json({
        success: false,
        message: "Registration session not found. Request a new OTP.",
      });
    }

    if (Date.now() > pending.expiresAt) {
      pendingUsers.delete(email);

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please register again.",
      });
    }

    if (pending.attempts >= 5) {
      pendingUsers.delete(email);

      return res.status(429).json({
        success: false,
        message: "Too many incorrect attempts. Register again.",
      });
    }

    if (pending.otp !== otp) {
      pending.attempts++;

      return res.status(400).json({
        success: false,
        message: "Incorrect OTP.",
      });
    }

    const { data: existingUser, error: lookupError } = await supabase
      .from("app_users")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (lookupError) {
      throw lookupError;
    }

    if (existingUser) {
      pendingUsers.delete(email);

      return res.status(409).json({
        success: false,
        message: "Account already exists. Please login.",
      });
    }

    const { data: user, error: insertError } = await supabase
      .from("app_users")
      .insert({
        name: pending.name,
        email: pending.email,
        phone: pending.phone,
        password_hash: pending.password_hash,
        role: "user",
        is_email_verified: true,
      })
      .select("id, name, email, phone, role")
      .single();

    if (insertError) {
      throw insertError;
    }

    pendingUsers.delete(email);

    const token = generateToken(user.id);

    return res.status(201).json({
      success: true,
      message: "Customer account created successfully!",
      token,
      user,
    });

  } catch (error) {
    console.error("Registration Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create customer account.",
    });
  }
});

// STEP 3: Customer Login
router.post("/login", authLimiter, async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = req.body.password;

    if (
      !emailRegex.test(email) ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email and password.",
      });
    }

    const { data: user, error } = await supabase
      .from("app_users")
      .select("id, name, email, phone, password_hash, role, is_email_verified")
      .eq("email", email)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.is_email_verified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email first.",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(user.id);

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });

  } catch (error) {
    console.error("Login Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
});

module.exports = router;
