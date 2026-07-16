const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const path = require("path");
const fs = require("fs");

dotenv.config({ path: path.join(__dirname, "../.env") });

const app = express();

// ==========================
// Middlewares
// ==========================

app.use(
  cors({
    origin: function (origin, callback) {
      if (
        !origin ||
        origin.includes("localhost") ||
        origin.endsWith(".onrender.com") ||
        origin.endsWith(".vercel.app")
      ) {
        return callback(null, true);
      }
      callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
    ],
  })
);

app.use(express.json());
app.use(cookieParser());

// ==========================
// API Routes
// ==========================

const authRoutes = require("./routes/authRoutes");
const affiliateRoutes = require("./routes/affiliateRoutes");
const trackingRoutes = require("./routes/trackingRoutes");
const adminRoutes = require("./routes/adminRoutes");
const webhookRoutes = require("./routes/webhookRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const settingsRoutes = require("./routes/settingsRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/affiliates", affiliateRoutes);
app.use("/api/track", trackingRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/settings", settingsRoutes);

// ==========================
// Seed Route
// ==========================

const { seedDatabase } = require("./controllers/adminController");
app.use("/api/admin/seed", seedDatabase);

// ==========================
// React Build Path
// ==========================

const clientPath = path.resolve(__dirname, "..", "client", "dist");

console.log("Frontend Path:", clientPath);

if (fs.existsSync(clientPath)) {
  console.log("Frontend build found.");

  app.use(express.static(clientPath));

  app.get("*", (req, res) => {
    if (req.path.startsWith("/api")) {
      return res.status(404).json({
        success: false,
        message: "API route not found",
      });
    }

    res.sendFile(path.join(clientPath, "index.html"));
  });
} else {
  console.log("Frontend build NOT found.");

  app.get("/", (req, res) => {
    res.json({
      success: true,
      message: "Backend is running successfully.",
    });
  });
}

module.exports = app;