const express = require("express");
const router = express.Router();

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const {
    getDoctors,
    toggleDoctorAvailability
} = require("../controllers/doctorController");

router.get("/", getDoctors);
router.patch("/:id", authGuard, authorize("doctor"), toggleDoctorAvailability);

module.exports = router;
