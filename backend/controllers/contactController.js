const { sendContactMail } = require("../utils/mailer");

// @route   POST /api/contact
const submitContactForm = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: "Name, email and message are all required" });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email address" });
    }
    if (message.trim().length < 10) {
      return res.status(400).json({ success: false, message: "Message must be at least 10 characters" });
    }

    await sendContactMail({ name, email, message });

    res.status(200).json({ success: true, message: "Thanks for reaching out! We'll get back to you soon." });
  } catch (error) {
    next(error);
  }
};

module.exports = { submitContactForm };
