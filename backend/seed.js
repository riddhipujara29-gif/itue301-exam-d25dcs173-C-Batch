const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");
const Doctor = require("./models/Doctor");

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    const doctorsToSeed = [
        {
            name: "Dr. Patel",
            specialization: "Cardiologist",
            consultationFee: 1000,
            isAvailable: true
        },
        {
            name: "Dr. Shah",
            specialization: "Dermatologist",
            consultationFee: 800,
            isAvailable: true
        },
        {
            name: "Dr. Mehta",
            specialization: "Orthopedic",
            consultationFee: 1200,
            isAvailable: false
        }
    ];

    for (const doc of doctorsToSeed) {
        await Doctor.updateOne(
            { name: doc.name },
            { $setOnInsert: doc },
            { upsert: true }
        );
    }

    const demoUsers = [
        {
            name: "Demo Patient",
            email: "testpatient@medislot.com",
            password: await bcrypt.hash("Patient@123", 10),
            phone: "9876543210",
            role: "patient"
        },
        {
            name: "Dr. Patel",
            email: "doctor@medislot.com",
            password: await bcrypt.hash("Doctor@123", 10),
            phone: "9876543211",
            role: "doctor"
        }
    ];

    for (const user of demoUsers) {
        await User.updateOne(
            { email: user.email },
            { $setOnInsert: user },
            { upsert: true }
        );
    }

    const totalDoctors = await Doctor.countDocuments();
    const unavailableDoctors = await Doctor.countDocuments({ isAvailable: false });
    console.log(`Seed complete. Doctors: ${totalDoctors} (unavailable: ${unavailableDoctors})`);

    await mongoose.disconnect();
}

seed().catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
});
