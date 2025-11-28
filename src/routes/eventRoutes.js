// src/routes/eventRoutes.js
const express = require("express");
const Event = require("../models/Event");
const authRequired = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

const router = express.Router();

function computeStatus(startAt, endAt) {
  const now = new Date();
  if (now < startAt) return "upcoming";
  if (now >= startAt && now <= endAt) return "live";
  return "ended";
}

// GET /api/events  -> list all
router.get("/", async (req, res) => {
  try {
    const events = await Event.find().sort({ startAt: 1 }).lean();

    const updated = events.map((e) => ({
      ...e,
      status: computeStatus(e.startAt, e.endAt),
    }));

    res.json({ events: updated });
  } catch (err) {
    console.error("Get events error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// GET /api/events/:id  -> single event details
router.get("/:id", async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const status = computeStatus(event.startAt, event.endAt);
    res.json({ event: { ...event, status } });
  } catch (err) {
    console.error("Get event by id error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// POST /api/events  (create, with optional image upload)
router.post("/", authRequired, upload.single("image"), async (req, res) => {
  try {
    const { title, date, time, venue, description, durationMinutes } = req.body;

    if (!title || !date || !time || !venue) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const startAt = new Date(`${date}T${time}:00`);
    const duration = Number(durationMinutes) || 120;
    const endAt = new Date(startAt.getTime() + duration * 60 * 1000);

    const status = computeStatus(startAt, endAt);
    const imageUrl = req.file?.path || null; // Cloudinary URL

    const event = await Event.create({
      title,
      date,
      time,
      venue,
      description,
      startAt,
      endAt,
      durationMinutes,
      status,
      imageUrl,
      host: req.user._id,
    });

    res.status(201).json({ event });
  } catch (err) {
    console.error("Create event error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
