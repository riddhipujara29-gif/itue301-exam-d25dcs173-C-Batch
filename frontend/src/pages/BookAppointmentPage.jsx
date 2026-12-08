
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API_URL from "../api";

function BookAppointmentPage() {

    const [doctors, setDoctors] = useState([]);
    const [doctorsLoading, setDoctorsLoading] = useState(true);
    const [doctorId, setDoctorId] = useState("");
    const [date, setDate] = useState("");
    const [timeSlot, setTimeSlot] = useState("");
    const [visitType, setVisitType] = useState("in-person");
    const [today] = useState(() => new Date().toISOString().split("T")[0]);

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const timeSlots = [
        "09:00", "09:30", "10:00", "10:30",
        "11:00", "11:30", "12:00", "12:30"
    ];

    // Fetch doctor list
    useEffect(() => {

        async function fetchDoctors() {
            try {
                const response = await fetch(
                    `${API_URL}/api/v1/doctors`
                );

                if (!response.ok) {
                    throw new Error("Unable to load doctors");
                }

                const data = await response.json();

                setDoctors(
                    Array.isArray(data)
                        ? data
                        : data.doctors || []
                );
            } catch (err) {
                setError(err.message);
            } finally {
                setDoctorsLoading(false);
            }
        }

        fetchDoctors();

    }, []);

    const selectedDoctor = doctors.find(
        (doctor) => doctor._id === doctorId
    );

    // Calculate fee during render
    const payableFee = selectedDoctor
        ? Math.round(
            selectedDoctor.consultationFee *
            (visitType === "video" ? 0.8 : 1)
        )
        : 0;


    // Book appointment
    async function handleSubmit(e) {

        e.preventDefault();

        setLoading(true);
        setError("");
        setMessage("");

        try {

            const response = await fetch(
                `${API_URL}/api/v1/appointments`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        doctorId,
                        date,
                        timeSlot,
                        visitType
                    })
                }
            );

            if (response.status === 401) {
                logout();
                navigate("/", { replace: true });
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Appointment booking failed"
                );
            }

            const appointment =
                data.appointment || data;

            setMessage(
                `Appointment booked successfully! Appointment No: ${appointment.appointmentNo}`
            );

            setDoctorId("");
            setDate("");
            setTimeSlot("");
            setVisitType("in-person");

        } catch (err) {

            setError(err.message);

        } finally {
            setLoading(false);
        }
    }


    return (
        <div className="container">

            <h1>Book Appointment</h1>

            {doctorsLoading && <p>Loading doctors...</p>}

            <form onSubmit={handleSubmit}>

                <label>Select Doctor</label>

                <select
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    disabled={doctorsLoading}
                    required
                >
                    <option value="">
                        {doctorsLoading ? "Loading doctors..." : "Choose Doctor"}
                    </option>

                    {doctors
                        .filter((doctor) => doctor.isAvailable)
                        .map((doctor) => (
                            <option
                                key={doctor._id}
                                value={doctor._id}
                            >
                                {doctor.name} - {doctor.specialization}
                                {" (₹"}{doctor.consultationFee}{")"}
                            </option>
                        ))}
                </select>


                <label>Select Date</label>

                <input
                    type="date"
                    value={date}
                    min={today}
                    onChange={(e) => setDate(e.target.value)}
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


                <button type="submit" disabled={loading}>
                    {loading ? "Booking..." : "Book Appointment"}
                </button>

            </form>

            {message && <p style={{ color: "green" }}>{message}</p>}

            {error && <p style={{ color: "red" }}>{error}</p>}

        </div>
    );
}

export default BookAppointmentPage;
