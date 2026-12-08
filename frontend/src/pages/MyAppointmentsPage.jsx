
import { useState } from "react";
import AppointmentCard from "../components/AppointmentCard";

function MyAppointmentsPage() {
    const [appointments, setAppointments] = useState([
        {
            appointmentNo: "MS1001",
            doctorName: "Dr. Patel",
            date: "2026-12-10",
            timeSlot: "09:00",
            visitType: "in-person",
            status: "booked",
            fee: 500
        },
        {
            appointmentNo: "MS1002",
            doctorName: "Dr. Shah",
            date: "2026-12-11",
            timeSlot: "10:30",
            visitType: "video",
            status: "completed",
            fee: 560
        }
    ]);

    function handleCancel(appointmentNo) {
        setAppointments((previous) =>
            previous.map((appointment) =>
                appointment.appointmentNo === appointmentNo
                    ? { ...appointment, status: "cancelled" }
                    : appointment
            )
        );
    }

    return (
        <div className="container">
            <h1>My Appointments</h1>

            {appointments.length === 0 ? (
                <p>No appointments found.</p>
            ) : (
                appointments.map((appointment) => (
                    <AppointmentCard
                        key={appointment.appointmentNo}
                        {...appointment}
                        onCancel={handleCancel}
                    />
                ))
            )}
        </div>
    );
}

export default MyAppointmentsPage;
