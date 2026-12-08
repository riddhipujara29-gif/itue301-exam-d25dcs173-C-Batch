
import { useState } from "react";

function BookAppointmentPage() {
    const doctors = [
        {
            id: "1",
            name: "Dr. Patel",
            specialization: "Cardiologist",
            consultationFee: 500
        },
        {
            id: "2",
            name: "Dr. Shah",
            specialization: "Dermatologist",
            consultationFee: 700
        },
        {
            id: "3",
            name: "Dr. Mehta",
            specialization: "Dentist",
            consultationFee: 1000
        }
    ];

    const timeSlots = [
        "09:00", "09:30", "10:00", "10:30",
        "11:00", "11:30", "12:00", "12:30"
    ];

    const [doctorId, setDoctorId] = useState("");
    const [date, setDate] = useState("");
    const [timeSlot, setTimeSlot] = useState("");
    const [visitType, setVisitType] = useState("in-person");

    const selectedDoctor = doctors.find(
        (doctor) => doctor.id === doctorId
    );

    // Derive fee during render, not in separate state
    const payableFee = selectedDoctor
        ? Math.round(
            selectedDoctor.consultationFee *
            (visitType === "video" ? 0.8 : 1)
        )
        : 0;

    function handleSubmit(e) {
        e.preventDefault();

        if (!doctorId || !date || !timeSlot) {
            alert("Please complete all fields");
            return;
        }

        alert(
            `Appointment details:\nDoctor: ${selectedDoctor.name}\nDate: ${date}\nTime: ${timeSlot}\nFee: ₹${payableFee}`
        );
    }

    return (
        <div className="container">
            <h1>Book Appointment</h1>

            <form onSubmit={handleSubmit}>

                <label>Select Doctor</label>
                <select
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    required
                >
                    <option value="">Choose Doctor</option>

                    {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                            {doctor.name} - {doctor.specialization}
                        </option>
                    ))}
                </select>

                <label>Select Date</label>
                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    required
                />

                <label>Select Time Slot</label>
                <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    required
                >
                    <option value="">Choose Time</option>

                    {timeSlots.map((slot) => (
                        <option key={slot} value={slot}>
                            {slot}
                        </option>
                    ))}
                </select>

                <label>Visit Type</label>
                <select
                    value={visitType}
                    onChange={(e) => setVisitType(e.target.value)}
                >
                    <option value="in-person">In-person</option>
                    <option value="video">Video</option>
                </select>

                <h3>Payable fee: ₹{payableFee}</h3>

                <button type="submit">
                    Book Appointment
                </button>

            </form>
        </div>
    );
}

export default BookAppointmentPage;
