
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {
    const { token, role, logout } = useAuth();

    return (
        <nav style={{
            padding: "15px",
            background: "#173B57",
            display: "flex",
            gap: "20px",
            alignItems: "center"
        }}>
            <strong style={{ color: "white" }}>MediSlot</strong>

            {token && (
                <>
                    {role === "doctor" ? (
                        <Link to="/doctor">Doctor Panel</Link>
                    ) : (
                        <>
                            <Link to="/book">Book Appointment</Link>
                            <Link to="/my-appointments">
                                My Appointments
                            </Link>
                        </>
                    )}

                    <button onClick={logout}>Logout</button>
                </>
            )}
        </nav>
    );
}

export default NavBar;
