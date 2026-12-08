const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function createToken(user) {
    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
}

// POST /api/v1/auth/register (Public - role always patient)
exports.register = async (req, res, next) => {
    try {
        const { name, email, password, phone } = req.body || {};

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const userPayload = {
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: "patient"
        };

        if (phone !== undefined) {
            userPayload.phone = phone;
        }

        const user = await User.create(userPayload);

        res.status(201).json({
            success: true,
            message: "Registration successful",
            token: createToken(user),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                ...(user.phone ? { phone: user.phone } : {}),
                role: user.role
            }
        });
    } catch (error) {
        next(error);
    }
};

// POST /api/v1/auth/login (Public)
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        res.status(200).json({
            success: true,
            message: "Login successful",
            token: createToken(user),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        next(error);
    }
};
