
function AppointmentCard({
    appointmentNo,
    doctorName,
    date,
    timeSlot,
    visitType,
    status,
    fee,
    onCancel
}) {
    const statusColors = {
        booked: "blue",
        "checked-in": "teal",
        "in-consultation": "orange",
        completed: "green",
        cancelled: "grey"
    };

    const formattedDate = new Date(date).toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            timeZone: "UTC"
        }
    );

    return (
        <div style={{
            border: "1px solid #ccc",
            padding: "15px",
            margin: "15px",
            borderRadius: "10px"
        }}>
            <h3>Appointment: {appointmentNo}</h3>

            <p>Doctor: {doctorName}</p>
            <p>Date: {formattedDate}</p>
            <p>Time: {timeSlot}</p>

            {visitType === "video" && (
                <strong>VIDEO</strong>
            )}

            <p>Visit Type: {visitType}</p>

            <p>
                Status:{" "}
                <span style={{
                    backgroundColor: statusColors[status] || "grey",
                    color: "white",
                    padding: "5px 10px",
                    borderRadius: "15px"
                }}>
                    {status}
                </span>
            </p>

            <p>Fee: ₹{fee}</p>

            {status === "booked" && (
                <button onClick={() => onCancel(appointmentNo)}>
                    Cancel
                </button>
            )}
        </div>
    );
}

export default AppointmentCard;
