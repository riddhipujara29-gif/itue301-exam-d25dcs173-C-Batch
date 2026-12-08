const Doctor = require("../models/Doctor");
const cache = require("../config/cache");

const DOCTORS_CACHE_KEY = "doctors:all";

// GET /api/v1/doctors (Public - cached 60s with X-Cache header)
exports.getDoctors = async (req, res, next) => {
    try {
        const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);

        if (cachedDoctors) {
            res.set("X-Cache", "HIT");
            return res.status(200).json({
                success: true,
                doctors: cachedDoctors
            });
        }

        const doctors = await Doctor.find({}).lean();
        cache.set(DOCTORS_CACHE_KEY, doctors);

        res.set("X-Cache", "MISS");
        res.status(200).json({
            success: true,
            doctors
        });
    } catch (error) {
        next(error);
    }
};

// PATCH /api/v1/doctors/:id (Doctor - toggle isAvailable and invalidate cache)
exports.toggleDoctorAvailability = async (req, res, next) => {
    try {
        const doctor = await Doctor.findById(req.params.id);

        if (!doctor) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found."
            });
        }

        doctor.isAvailable = !doctor.isAvailable;
        await doctor.save();

        cache.del(DOCTORS_CACHE_KEY);

        res.status(200).json({
            success: true,
            message: "Doctor availability updated",
            doctor
        });
    } catch (error) {
        next(error);
    }
};
