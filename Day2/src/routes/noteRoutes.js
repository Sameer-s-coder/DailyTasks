
const express = require("express");

const router = express.Router();

const {
    getAllEvents,
    getEventById,
    registerStudent,
    getEventRegistrations
} = require("../controllers/noteControllers");

// GET all campus events
router.get("/", getAllEvents);

// GET specific event
router.get("/:id", getEventById);

// POST student registration
router.post("/:id/register", registerStudent);

// GET event registrations and waitlist
router.get("/:id/registrations", getEventRegistrations);

module.exports = router;
