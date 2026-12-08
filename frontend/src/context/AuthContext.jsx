
import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [role, setRole] = useState(null);

    function login(userData, authToken) {
        setUser(userData);
        setToken(authToken);
        setRole(userData.role);
    }

    function logout() {
        setUser(null);
        setToken(null);
        setRole(null);
    }

    return (
        <AuthContext.Provider
            value={{ user, token, role, login, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
