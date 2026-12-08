
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("patient");

    const { login } = useAuth();
    const navigate = useNavigate();

    function handleLogin(e) {
        e.preventDefault();

        if (!email || !password) {
            alert("Please enter email and password");
            return;
        }

        const user = {
            name: email.split("@")[0],
            email,
            role
        };

        // Temporary demo token for Task 1
        login(user, "demo-token");

        navigate(role === "doctor" ? "/doctor" : "/book");
    }

    return (
        <div className="container">
            <h1>MediSlot Login</h1>

            <form onSubmit={handleLogin}>
                <input
                    type="email"
                    placeholder="Enter email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <input
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                >
                    <option value="patient">Patient</option>
                    <option value="doctor">Doctor</option>
                </select>

                <button type="submit">Login</button>
            </form>
        </div>
    );
}

export default LoginPage;
