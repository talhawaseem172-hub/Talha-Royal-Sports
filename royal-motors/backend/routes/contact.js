
const express = require("express");
const supabase = require("../supabase");

const router = express.Router();

// POST /api/contact/submit
router.post("/submit", async (req, res) => {
  try {
    const { name, email, interest, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email and message are required.",
      });
    }

    const { data, error } = await supabase
      .from("enquiries")
      .insert({
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        phone: "Not provided",
        vehicle: String(interest || "General enquiry").trim(),
        message: String(message).trim(),
      })
      .select()
      .single();

    if (error) {
      console.error("Supabase Enquiry Error:", error);

      return res.status(500).json({
        success: false,
        message: "Unable to save your enquiry.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Your enquiry has been submitted successfully!",
      enquiry: data,
    });

  } catch (error) {
    console.error("Contact Route Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to submit your enquiry.",
    });
  }
});

module.exports = router;
