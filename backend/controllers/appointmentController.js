const crypto = require("crypto");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/appointmentEvents");

const STATUS_FLOW = [
    "booked",
    "checked-in",
    "in-consultation",
    "completed"
];

function toMidnightUTC(dateInput) {
    const datePart = String(dateInput).includes("T")
        ? String(dateInput).split("T")[0]
        : String(dateInput);
    return new Date(`${datePart}T00:00:00.000Z`);
}

// POST /api/v1/appointments (Patient)
exports.createAppointment = async (req, res, next) => {
    try {
        const { doctorId, date, timeSlot, visitType } = req.body;
        const appointmentDate = toMidnightUTC(date);

        const doctor = await Doctor.findById(doctorId);

        if (!doctor || !doctor.isAvailable) {
            return res.status(400).json({
                success: false,
                message: "Doctor does not exist or is currently unavailable."
            });
        }

        // Prevent double-booking the same doctor, date (midnight UTC), and timeSlot
        const existingAppointment = await Appointment.findOne({
            doctorId,
            date: appointmentDate,
            timeSlot,
            status: { $ne: "cancelled" }
        });

        if (existingAppointment) {
            return res.status(409).json({
                success: false,
                message: "This doctor is already booked for that time slot."
            });
        }

        const resolvedVisitType = visitType || "in-person";
        const fee = Math.round(
            doctor.consultationFee * (resolvedVisitType === "video" ? 0.8 : 1)
        );

        const appointment = await Appointment.create({
            appointmentNo: `MS${Date.now()}${crypto.randomInt(100, 999)}`,
            patientId: req.user.id,
            doctorId,
            date: appointmentDate,
            timeSlot,
            visitType: resolvedVisitType,
            fee,
            status: "booked"
        });

        appointmentEvents.emit("appointment-booked", {
            appointmentNo: appointment.appointmentNo,
            doctorName: doctor.name,
            date: appointmentDate.toISOString().slice(0, 10),
            timeSlot
        });

        res.status(201).json({
            success: true,
            message: "Appointment booked successfully",
            appointment
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/v1/appointments/my (Patient)
exports.getMyAppointments = async (req, res, next) => {
    try {
        const appointments = await Appointment.find({
            patientId: req.user.id
        })
            .populate("doctorId", "name specialization")
            .sort({ date: -1, createdAt: -1 });

        res.status(200).json({
            success: true,
            appointments
        });
    } catch (error) {
        next(error);
    }
};

// PATCH /api/v1/appointments/:id/cancel (Owner only)
exports.cancelAppointment = async (req, res, next) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found."
            });
        }

        if (appointment.patientId.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Forbidden. You can only cancel your own appointment."
            });
        }

        if (appointment.status !== "booked") {
            return res.status(400).json({
                success: false,
                message: `Cannot cancel an appointment with status '${appointment.status}'.`
            });
        }

        appointment.status = "cancelled";
        await appointment.save();
        await appointment.populate("doctorId", "name specialization");

        res.status(200).json({
            success: true,
            message: "Appointment cancelled successfully",
            appointment
        });
    } catch (error) {
        next(error);
    }
};

// PATCH /api/v1/appointments/:id/status (Doctor)
exports.updateAppointmentStatus = async (req, res, next) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found."
            });
        }

        const currentIndex = STATUS_FLOW.indexOf(appointment.status);

        if (currentIndex === -1 || currentIndex === STATUS_FLOW.length - 1) {
            return res.status(400).json({
                success: false,
                message: `Cannot advance appointment from status '${appointment.status}'.`
            });
        }

        const expectedNextStatus = STATUS_FLOW[currentIndex + 1];
        const requestedStatus = req.body?.status;

        if (requestedStatus !== undefined && requestedStatus !== expectedNextStatus) {
            return res.status(400).json({
                success: false,
                message: `Invalid status transition. Next allowed status is '${expectedNextStatus}'.`
            });
        }

        appointment.status = expectedNextStatus;
        await appointment.save();
        await appointment.populate("doctorId", "name specialization");

        res.status(200).json({
            success: true,
            message: "Appointment status updated",
            appointment
        });
    } catch (error) {
        next(error);
    }
};
