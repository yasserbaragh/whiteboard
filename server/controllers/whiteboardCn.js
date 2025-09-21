import redis from "../config/redis.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const register = async (req, res) => {
    console.log(req.body)
    const { username, password } = req.body
    if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" })
    }

    const exists = await redis.hExists("users", username)
    if (exists) {
        return res.status(400).json({ message: "Username already taken" })
    }

    const hashed = await bcrypt.hash(password, 10)

    await redis.hSet("users", username, hashed)

    res.json({ message: "User registered successfully" })
}

const login = async (req, res) => {
    const { username, password } = req.body
    if (!username || !password) {
        return res.status(400).json({ message: "Username and password required" })
    }

    const stored = await redis.hGet("users", username)
    if (!stored) {
        return res.status(400).json({ message: "Invalid username or password" })
    }

    const match = await bcrypt.compare(password, stored)
    if (!match) {
        return res.status(400).json({ message: "Invalid username or password" })
    }

    const accessToken = jwt.sign({ username }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
    const refreshToken = jwt.sign({ username }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: "7d" });

    await redis.hSet("refreshToken", username, refreshToken)

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    }).json({ message: "Login successful", username, accessToken })
}

const refreshToken = async (req, res) => {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: "No refresh token" });

    try {
        const payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
        const storedToken = await redis.hGet("refreshTokens", payload.username);
        if (storedToken !== token) throw new Error("Invalid refresh token");

        const accessToken = jwt.sign({ username: payload.username }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: "15m" });
        res.json({ accessToken });
    } catch (err) {
        return res.status(403).json({ message: "Invalid or expired refresh token" });
    }
};

const logout = async (req, res) => {
  const token = req.cookies.refreshToken;
  if (token) {
    try {
      const payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
      await redis.hDel("refreshTokens", payload.username);
    } catch {}
  }
  res.clearCookie("refreshToken").json({ message: "Logged out" });
};

const getProfileWhiteboards = async(req,res) => {
    const {username} = req.params
    console.log('v')
    try {
        const rooms = await redis.sMembers(`client:${username}:rooms`)
        console.log(rooms)
        return res.status(200).json(rooms)
    } catch (error) {
        
    }
}
export { logout, login, register, refreshToken, getProfileWhiteboards }