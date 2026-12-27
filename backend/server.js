
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

require("dotenv").config();

const Booking = require("./models/Booking");
const Admin = require("./models/Admin");
const verifyAdmin = require("./middleware/authMiddleware");
const Service = require("./models/Service");
const Provider = require("./models/Provider");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to ServiceSpot Backend!");
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "ServiceSpot backend is running!"
  });
});




 // Get All Active Services
app.get("/api/services", async (req, res) => {
  try {
    const services = await Service.find({
      isActive: true
    }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: services.length,
      services
    });

  } catch (error) {
    console.error("Fetch services error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch services"
    });
  }
});





 // Add New Service - Admin Only
app.post("/api/services", verifyAdmin, async (req, res) => {
  try {
    const { name, description, category } = req.body || {};

    // Check required fields
    if (
      typeof name !== "string" ||
      typeof category !== "string" ||
      !name.trim() ||
      !category.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Service name and category are required"
      });
    }

    // Check description
    if (
      description !== undefined &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid service description"
      });
    }

    // Create service
    const service = new Service({
      name: name.trim(),
      description: description?.trim() || "",
      category: category.trim()
    });

    const savedService = await service.save();

    res.status(201).json({
      success: true,
      message: "Service added successfully",
      service: savedService
    });

  } catch (error) {
    // Handle duplicate service names
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This service already exists"
      });
    }

    // Handle validation errors
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    console.error("Add service error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to add service"
    });
  }
});





 // Provider Registration
app.post("/api/providers/register", async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      password,
      services,
      experienceYears,
      city,
      serviceAreas,
      description
    } = req.body || {};

    // Validate required fields
    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof password !== "string" ||
      !fullName.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required registration details"
      });
    }

    // Validate name
    if (fullName.trim().length < 3 || fullName.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must contain 3 to 50 characters"
      });
    }

    // Validate email format
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address"
      });
    }

    // Validate password
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    // Validate phone number
    if (!/^\+?[0-9]{10,15}$/.test(phone.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid phone number"
      });
    }

    // Validate services
    if (!Array.isArray(services) || services.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one service"
      });
    }

    if (
      services.some(
        (serviceId) =>
          typeof serviceId !== "string" ||
          !mongoose.Types.ObjectId.isValid(serviceId)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid service selection"
      });
    }

    // Validate experience
    const experience = Number(experienceYears);

    if (
      experienceYears === "" ||
      experienceYears === null ||
      experienceYears === undefined ||
      !Number.isInteger(experience) ||
      experience < 0 ||
      experience > 60
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid experience in years"
      });
    }

    // Validate city
    if (typeof city !== "string" || !city.trim()) {
      return res.status(400).json({
        success: false,
        message: "City is required"
      });
    }

    // Validate optional fields
    if (
      (description !== undefined && typeof description !== "string") ||
      (serviceAreas !== undefined && !Array.isArray(serviceAreas)) ||
      (Array.isArray(serviceAreas) &&
        serviceAreas.some(area => typeof area !== "string"))
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid optional registration details"
      });
    }

    // Check whether selected services exist and are active
    const activeServices = await Service.find({
      _id: { $in: services },
      isActive: true
    });

    const uniqueServiceIds = [...new Set(services)];

    if (activeServices.length !== uniqueServiceIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more selected services are invalid or inactive"
      });
    }

    // Check duplicate email
    const existingProvider = await Provider.findOne({
      email: email.trim().toLowerCase()
    });

    if (existingProvider) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    // Create provider
    const provider = new Provider({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      services: uniqueServiceIds,
      experienceYears: experience,
      city: city.trim(),
      serviceAreas: (serviceAreas || [])
        .map(area => area.trim())
        .filter(Boolean),
      description: description?.trim() || "",
      status: "Pending"
    });

    await provider.save();

    res.status(201).json({
      success: true,
      message: "Registration successful. Waiting for admin approval."
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    console.error("Provider registration error:", error.message);

    res.status(500).json({
      success: false,
      message: "Provider registration failed"
    });
  }
});









// Create Booking - Public
app.post("/api/bookings", async (req, res) => {
  try {
    const {
      customerName,
      address,
      service,
      bookingDate,
      requirements
    } = req.body || {};

    // Required field validation
    if (
      !customerName ||
      !address ||
      !service ||
      !bookingDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required booking details"
      });
    }

    // Data type validation
    if (
      typeof customerName !== "string" ||
      typeof address !== "string" ||
      typeof service !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking details"
      });
    }

    // Remove unnecessary spaces
    const cleanName = customerName.trim();
    const cleanAddress = address.trim();
    const cleanService = service.trim();

    if (!cleanName || !cleanAddress || !cleanService) {
      return res.status(400).json({
        success: false,
        message: "Booking details cannot be empty"
      });
    }

    // Requirements validation
    if (
      requirements !== undefined &&
      typeof requirements !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid requirements"
      });
    }

    // Date validation
    const parsedDate = new Date(bookingDate);

    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking date"
      });
    }

    // Create booking
    const booking = new Booking({
      customerName: cleanName,
      address: cleanAddress,
      service: cleanService,
      bookingDate: parsedDate,
      requirements: requirements?.trim() || ""
    });

    const savedBooking = await booking.save();

    res.status(201).json({
      success: true,
      message: "Booking saved successfully!",
      booking: savedBooking
    });

  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    console.error("Booking creation error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to save booking"
    });
  }
});

// Get All Bookings - Admin Only
app.get("/api/bookings", verifyAdmin, async (req, res) => {
  try {
    const bookings = await Booking.find().sort({
      createdAt: -1
    });

    res.json({
      success: true,
      bookings
    });

  } catch (error) {
    console.error("Fetch bookings error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch bookings"
    });
  }
});



 // Get All Pending Providers - Admin Only
app.get("/api/providers/pending", verifyAdmin, async (req, res) => {
  try {
    const providers = await Provider.find({
      status: "Pending"
    })
      .select("-password")
      .populate("services", "name category")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: providers.length,
      providers
    });

  } catch (error) {
    console.error("Fetch pending providers error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch pending providers"
    });
  }
});


// Approve or Reject a Provider - Admin Only
app.patch("/api/providers/:id/status", verifyAdmin, async (req, res) => {
  try {
    const { status } = req.body || {};

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be Approved or Rejected"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid provider ID"
      });
    }

    const provider = await Provider.findByIdAndUpdate(
      req.params.id,
      { status },
      { returnDocument: "after", runValidators: true }
    ).select("-password");

    if (!provider) {
      return res.status(404).json({
        success: false,
        message: "Provider not found"
      });
    }

    res.json({
      success: true,
      message: `Provider ${status.toLowerCase()} successfully`,
      provider
    });

  } catch (error) {
    console.error("Update provider error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to update provider status"
    });
  }
});


// Get Approved Providers - Public
app.get("/api/providers", async (req, res) => {
  try {
    const providers = await Provider.find({ status: "Approved" })
      .select("fullName services experienceYears city serviceAreas description")
      .populate("services", "name")
      .sort({ createdAt: -1 });

    res.json({ success: true, providers });
  } catch (error) {
    console.error("Fetch providers error:", error.message);
    res.status(500).json({
      success: false,
      message: "Failed to fetch providers"
    });
  }
});



// Update Booking Status - Admin Only
app.patch(
  "/api/bookings/:id/status",
  verifyAdmin,
  async (req, res) => {
    try {
      const { status } = req.body || {};

      const allowedStatuses = [
        "Pending",
        "Accepted",
        "Rejected",
        "Completed"
      ];

      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking status"
        });
      }

      // MongoDB ID validation
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid booking ID"
        });
      }

      const booking = await Booking.findByIdAndUpdate(
        req.params.id,
        { status },
        {
          returnDocument: "after",
          runValidators: true
        }
      );

      if (!booking) {
        return res.status(404).json({
          success: false,
          message: "Booking not found"
        });
      }

      res.json({
        success: true,
        message: "Booking status updated successfully",
        booking
      });

    } catch (error) {
      console.error("Update booking error:", error.message);

      res.status(500).json({
        success: false,
        message: "Failed to update booking status"
      });
    }
  }
);

// Admin Login
app.post("/api/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase()
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      admin.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      {
        id: admin._id,
        role: "admin"
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || "1d"
      }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email
      }
    });

  } catch (error) {
    console.error("Admin login error:", error.message);

    res.status(500).json({
      success: false,
      message: "Admin login failed"
    });
  }
});

// Handle invalid JSON and other middleware errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body"
    });
  }

  console.error("Server error:", err.message);

  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

// Connect to MongoDB and start server
async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
}

startServer();
