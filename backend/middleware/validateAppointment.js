const mongoose = require("mongoose");

const ALLOWED_SLOTS = [
    "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30"
];

const ALLOWED_VISIT_TYPES = ["in-person", "video"];

function validateAppointment(req, res, next) {
    const { doctorId, date, timeSlot, visitType } = req.body || {};

    if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
        return res.status(400).json({
            success: false,
            message: "Invalid or missing doctorId."
        });
    }

    if (!date || typeof date !== "string") {
        return res.status(400).json({
            success: false,
            message: "Valid appointment date is required."
        });
    }

    const datePart = date.includes("T") ? date.split("T")[0] : date;
    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(datePart)
        ? new Date(`${datePart}T00:00:00.000Z`)
        : new Date(date);

    if (
        Number.isNaN(parsedDate.getTime()) ||
        (/^\d{4}-\d{2}-\d{2}$/.test(datePart) &&
            parsedDate.toISOString().slice(0, 10) !== datePart)
    ) {
        return res.status(400).json({
            success: false,
            message: "Invalid appointment date format."
        });
    }

    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const todayMidnightUTC = new Date(`${todayStr}T00:00:00.000Z`);

    if (parsedDate < todayMidnightUTC) {
        return res.status(400).json({
            success: false,
            message: "Appointment date cannot be in the past."
        });
    }

    if (!timeSlot || !ALLOWED_SLOTS.includes(timeSlot)) {
        return res.status(400).json({
            success: false,
            message: `Invalid timeSlot. Allowed slots: ${ALLOWED_SLOTS.join(", ")}.`
        });
    }

    if (!visitType || !ALLOWED_VISIT_TYPES.includes(visitType)) {
        return res.status(400).json({
            success: false,
            message: "Invalid visitType. Allowed values: in-person, video."
        });
    }

    next();
}

module.exports = validateAppointment;
