
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";
import API_URL from "../api";

function MyAppointmentsPage() {

    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(Boolean(token));
    const [error, setError] = useState("");
    const [cancelError, setCancelError] = useState("");

    const [status, setStatus] = useState("All");
    const [type, setType] = useState("All");

    // Fetch appointments from backend
    useEffect(() => {
        if (!token) return;

        const controller = new AbortController();

        async function fetchAppointments() {
            setError("");

            try {

                const response = await fetch(
                    `${API_URL}/api/v1/appointments/my`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`
                        },
                        signal: controller.signal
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
                        "Unable to load your appointments. Please try again."
                    );
                }

                setAppointments(
                    Array.isArray(data)
                        ? data
                        : data.appointments || []
                );

            } catch (err) {

                if (err.name !== "AbortError") {
                    setError(
                        "Unable to load your appointments. Please try again."
                    );
                }

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        fetchAppointments();

        return () => controller.abort();
    }, [token, logout, navigate]);


    // Cancel appointment
    async function handleCancel(appointmentNo) {
        const appointment = appointments.find(
            (item) => item.appointmentNo === appointmentNo
        );

        if (!appointment) return;

        setCancelError("");

        try {

            const response = await fetch(
                `${API_URL}/api/v1/appointments/${appointment._id}/cancel`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.status === 401) {
                logout();
                navigate("/", { replace: true });
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Cancellation failed");
            }

            const updatedAppointment =
                data.appointment || data;

            setAppointments((previous) =>
                previous.map((item) =>
                    item._id === appointment._id
                        ? {
                            ...item,
                            ...updatedAppointment
                        }
                        : item
                )
            );

        } catch (err) {
            setCancelError(err.message || "Unable to cancel appointment.");
        }
    }


    // Combine both filters on existing array
    const filteredAppointments = appointments.filter(
        (appointment) =>
            (status === "All" || appointment.status === status) &&
            (type === "All" || appointment.visitType === type)
    );


    return (
        <div className="container">

            <h1>My Appointments</h1>

            <h3>Filter Appointments</h3>

            <label>Status</label>

            <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
            >
                <option value="All">All</option>
                <option value="booked">Booked</option>
                <option value="checked-in">Checked-in</option>
                <option value="in-consultation">
                    In-consultation
                </option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
            </select>


            <label>Visit Type</label>

            <select
                value={type}
                onChange={(e) => setType(e.target.value)}
            >
                <option value="All">All</option>
                <option value="in-person">In-person</option>
                <option value="video">Video</option>
            </select>


            {loading && <h3>Loading appointments...</h3>}


            {error && <p style={{ color: "red" }}>{error}</p>}

            {cancelError && <p style={{ color: "red" }}>{cancelError}</p>}


            {!loading && !error && (
                <>
                    {filteredAppointments.length === 0 ? (
                        <p>No appointments found.</p>
                    ) : (
                        filteredAppointments.map((appointment) => (
                            <AppointmentCard
                                key={appointment._id}
                                appointmentNo={appointment.appointmentNo}
                                doctorName={
                                    appointment.doctorId?.name || "Doctor"
                                }
                                date={appointment.date}
                                timeSlot={appointment.timeSlot}
                                visitType={appointment.visitType}
                                status={appointment.status}
                                fee={appointment.fee}
                                onCancel={handleCancel}
                            />
                        ))
                    )}
                </>
            )}

        </div>
    );
}

export default MyAppointmentsPage;
