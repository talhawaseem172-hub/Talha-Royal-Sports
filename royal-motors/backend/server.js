
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const { rateLimit } = require("express-rate-limit");
const jwt = require("jsonwebtoken");
const supabase = require("./supabase");

const app = express();
const PORT = process.env.PORT || 5000;

// =====================================
// BASIC CONFIGURATION
// =====================================

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10kb" }));

// =====================================
// EMAIL CONFIGURATION
// =====================================

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_PASSWORD,
  },
});

// =====================================
// RATE LIMITING
// =====================================

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many submissions. Please try again later.",
  },
});

// =====================================
// ADMIN AUTHENTICATION
// =====================================

function verifyAdmin(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Admin login required.",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "JWT secret is not configured.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied.",
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired login. Please login again.",
    });
  }
}

// =====================================
// SERVER TEST
// =====================================

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "TALHA ROYAL SPORTS Backend is running.",
  });
});

// =====================================
// ADMIN LOGIN
// =====================================

app.post("/api/admin/login", (req, res) => {
  try {
    const password = String(req.body?.password || "");

    if (!process.env.ADMIN_PASSWORD || !process.env.JWT_SECRET) {
      return res.status(500).json({
        success: false,
        message: "Admin authentication is not configured.",
      });
    }

    if (!password || password !== process.env.ADMIN_PASSWORD) {
      return res.status(401).json({
        success: false,
        message: "Incorrect admin password.",
      });
    }

    const token = jwt.sign(
      { role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    return res.json({
      success: true,
      token,
      message: "Admin login successful.",
    });
  } catch (error) {
    console.error("Admin login error:", error);

    return res.status(500).json({
      success: false,
      message: "Admin login failed.",
    });
  }
});

// =====================================
// ADMIN: GET REGISTERED USERS
// =====================================

app.get("/api/admin/users", verifyAdmin, async (req, res) => {
  try {
    let allUsers = [];
    let page = 1;
    const perPage = 1000;

    // Fetch all registered Auth users page by page
    while (true) {
      const { data, error } =
        await supabase.auth.admin.listUsers({
          page,
          perPage,
        });

      if (error) {
        console.error("Supabase Auth users error:", error.message);

        return res.status(500).json({
          success: false,
          message: "Could not load registered users from Supabase.",
        });
      }

      const currentUsers = data?.users || [];

      allUsers = allUsers.concat(currentUsers);

      if (currentUsers.length < perPage) {
        break;
      }

      page++;

      if (page > 100) {
        break;
      }
    }

    // Match the fields expected by your existing App.jsx
    const users = allUsers.map((user) => ({
      id: user.id,
      full_name:
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        "Not provided",
      email: user.email || "",
      phone:
        user.phone ||
        user.user_metadata?.phone ||
        "Not provided",
      created_at: user.created_at || null,
    }));

    // Newest registrations first
    users.sort((a, b) => {
      return (
        new Date(b.created_at || 0).getTime() -
        new Date(a.created_at || 0).getTime()
      );
    });

    return res.json({
      success: true,
      total: users.length,
      users,
    });
  } catch (error) {
    console.error("Registered users error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while loading registered users.",
    });
  }
});

// =====================================
// ADMIN: DELETE REGISTERED USER
// =====================================

app.delete(
  "/api/admin/users/:id",
  verifyAdmin,
  async (req, res) => {
    try {
      const userId = String(req.params.id || "").trim();

      // Validate UUID
      const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

      if (!uuidPattern.test(userId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user ID.",
        });
      }

      const { data, error } =
        await supabase.auth.admin.deleteUser(userId);

      if (error) {
        console.error("Delete user error:", error.message);

        return res.status(500).json({
          success: false,
          message: "Could not delete this user.",
        });
      }

      return res.json({
        success: true,
        message: "User account deleted successfully.",
        user: data || null,
      });
    } catch (error) {
      console.error("Delete registered user error:", error);

      return res.status(500).json({
        success: false,
        message: "Server error while deleting user.",
      });
    }
  }
);

// =====================================
// ADMIN: GET ENQUIRIES
// =====================================

app.get("/api/admin/enquiries", verifyAdmin, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Supabase enquiries error:", error.message);

      return res.status(500).json({
        success: false,
        message: "Could not load enquiries.",
      });
    }

    return res.json({
      success: true,
      enquiries: data || [],
    });
  } catch (error) {
    console.error("Enquiries error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while loading enquiries.",
    });
  }
});

// =====================================
// CONTACT FORM SUBMISSION
// =====================================

app.post("/api/contact/submit", contactLimiter, async (req, res) => {
  try {
    const {
      name,
      email,
      interest,
      message,
      phone,
    } = req.body || {};

    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const cleanInterest = String(interest || "").trim();
    const cleanMessage = String(message || "").trim();
    const cleanPhone = String(phone || "").trim();

    const validInterests = [
      "Cars",
      "Bikes",
      "Both",
      "General Enquiry",
    ];

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !cleanName ||
      !cleanEmail ||
      !cleanInterest ||
      !cleanMessage
    ) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (
      cleanName.length > 100 ||
      cleanEmail.length > 150 ||
      cleanPhone.length > 30 ||
      cleanMessage.length > 3000 ||
      !validInterests.includes(cleanInterest)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please check your form information.",
      });
    }

    const { error: databaseError } = await supabase
      .from("enquiries")
      .insert([
        {
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone || "Not provided",
          vehicle: cleanInterest,
          message: cleanMessage,
        },
      ]);

    if (databaseError) {
      console.error("Supabase insert error:", databaseError.message);

      return res.status(500).json({
        success: false,
        message: "Your enquiry could not be saved. Please try again.",
      });
    }

    let emailSent = false;

    if (process.env.SMTP_EMAIL && process.env.SMTP_PASSWORD) {
      try {
        await transporter.sendMail({
          from: `"TALHA ROYAL SPORTS" <${process.env.SMTP_EMAIL}>`,
          to: cleanEmail,
          subject: "We received your enquiry",
          text: `Hello ${cleanName},

Thank you for contacting TALHA ROYAL SPORTS.

Your enquiry about ${cleanInterest} has been received.
Our team will get back to you.

TALHA ROYAL SPORTS`,
        });

        if (process.env.ADMIN_EMAIL) {
          await transporter.sendMail({
            from: `"TALHA ROYAL SPORTS" <${process.env.SMTP_EMAIL}>`,
            to: process.env.ADMIN_EMAIL,
            subject: "New Website Enquiry",
            text: `New enquiry received:

Name: ${cleanName}
Email: ${cleanEmail}
Phone: ${cleanPhone || "Not provided"}
Interest: ${cleanInterest}
Message: ${cleanMessage}`,
          });
        }

        emailSent = true;
      } catch (emailError) {
        console.error("Email error:", emailError.message);
      }
    }

    return res.status(201).json({
      success: true,
      emailSent,
      message: "Your enquiry has been submitted successfully.",
    });
  } catch (error) {
    console.error("Contact form error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again.",
    });
  }
});

// =====================================
// UNKNOWN ROUTE
// =====================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found.",
  });
});

// =====================================
// START SERVER
// =====================================

app.listen(PORT, () => {
  console.log("------------------------------------");
  console.log("TALHA ROYAL SPORTS BACKEND");
  console.log(`Server running on port ${PORT}`);
  console.log("------------------------------------");
});
