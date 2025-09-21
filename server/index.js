import dotenv from 'dotenv';
import express from 'express';
import { createServer } from 'node:http';
import { Server } from "socket.io"
import { WebSocketServer } from 'ws'
import cors from "cors"

dotenv.config();


import redis from "./config/redis.js"
import loginRoutes from "./routes/whiteboard.js"
import client from './config/redis.js';

const app = express();
app.use(express.json());
const server = createServer(app)
const io = new Server(server);
const PORT = process.env.PORT;


app.get('/', (req, res) => {
  res.send('Hello from Express!');
});

const corsOptions = {
  origin: 'http://localhost:5173',
  credentials: true
};

app.use(cors(corsOptions));

io.on('connection', (socket) => {
  console.log('a user connected');
});

const openSocketBoard = () => {
  console.log("openSocketBoard called");
  const rooms = new Map()
  const wss = new WebSocketServer({ server });
  console.log("WebSocketServer created");
  wss.on('connection', async function connection(ws, req) {
    console.log("New WebSocket connection");
    const parsedUrl = new URL(req.url, "http://localhost");
    const roomId = parsedUrl.searchParams.get("roomId");
    const username = parsedUrl.searchParams.get("username")
    console.log("Parsed roomId:", roomId);
    console.log("username:", username);

    if (!roomId) {
      console.log("No roomId provided in connection URL");
      ws.on("message", async (data) => {
        console.log("Received message (no roomId):", data);
        const decoded = data.toString();
        const message = JSON.parse(decoded);
        console.log("Decoded:", message);
        if (message.type === "create-room") {
          console.log("Received create-room message");
          function generateRoomId(length = 8) {
            return Math.random().toString(36).substr(2, length);
          }

          const roomId = generateRoomId();
          console.log("Generated roomId:", roomId);
          ws.send(JSON.stringify({ type: "createRoom", roomId }))
          await redis.sAdd("rooms", `room:${roomId}`)
        }
      })

      return;
    }
    const roomExists = await redis.sIsMember("rooms", `room:${roomId}`)
    if (roomExists && !rooms.has(roomId)) {
      console.log(`Room ${roomId} does not exist, creating new room`);
      rooms.set(roomId, new Set())
    } else if (!roomExists) {
      console.log("tara")
      ws.send(JSON.stringify({ type: "room-not-found" }))
      return
    } else {
      console.log(`Room ${roomId} already exists`);
    }

    rooms.get(roomId).add(ws)
    console.log(`Added client ${username} to room ${roomId}. Total clients: ${rooms.get(roomId).size}`);
    await redis.sAdd(`client:${username}:rooms`, roomId)
    await redis.sAdd(`room:${roomId}:clients`, username)

    await broadcastUsers(roomId);

    const oldData = await redis.hGetAll(`room:${roomId}:drawing`);
    Object.values(oldData).forEach((action) => {
      ws.send(action);
    });

    ws.on("message", async (data) => {
      console.log(`Received message in room ${roomId}:`, data.toString());

      if (JSON.parse(data.toString()).type === "clear") {
        await redis.del(`room:${roomId}:drawing`);
      }

      if (JSON.parse(data.toString()).type === "cursor-move") {
        // forward cursor move to everyone else (no Redis persistence needed)
        rooms.get(roomId).forEach((client) => {
          if (client !== ws && client.readyState === ws.OPEN) {
            client.send(JSON.stringify({ ...JSON.parse(data.toString()), username }));
          }
        });
        return; // don't store cursor in redis
      }

      const actionId = await redis.incr(`room:${roomId}:actionCounter`);
      await redis.hSet(`room:${roomId}:drawing`, actionId.toString(), data.toString());

      rooms.get(roomId).forEach(async (client) => {
        if (client !== ws && client.readyState === ws.OPEN) {
          console.log(`Sending message to client in room ${roomId}`);
          client.send(data.toString());
        }
      });
    });

    ws.on('close', function close() {
      rooms.get(roomId).delete(ws)
      console.log(`Client left room: ${roomId}`);
      console.log(`Remaining clients in room ${roomId}: ${rooms.get(roomId).size}`);
    });

    async function broadcastUsers(roomId) {
      const users = await redis.sMembers(`room:${roomId}:clients`);
      const message = JSON.stringify({ type: "users", users });
      rooms.get(roomId).forEach((client) => {
        if (client.readyState === ws.OPEN) {
          client.send(message);
        }
      });
    }

    console.log("Sending welcome message to client");
    ws.send('Welcome to the WebSocket server!');
  });


  console.log('WebSocket server is running on ws://localhost:4000');
}

openSocketBoard()

app.use("/api/auth", loginRoutes)

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});