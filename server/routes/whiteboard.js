import express from "express"
import { getProfileWhiteboards, login, refreshToken, register } from "../controllers/whiteboardCn.js"

const router = express.Router()

router.post("/login", login)
router.post("/register", register)
router.post("/refresh", refreshToken)

router.get('/profile/:username/rooms', getProfileWhiteboards)

export default router