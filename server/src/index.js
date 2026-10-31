
import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// Temporary room storage
const rooms = new Map();

app.get("/", (req, res) => {
  res.send("CodeRoom server is working!");
});

// Socket connection
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // JOIN ROOM
  socket.on("join-room", (roomId) => {
    if (
      typeof roomId !== "string" ||
      !/^[a-zA-Z0-9_-]{1,50}$/.test(roomId)
    ) {
      socket.emit("room-error", "Invalid room ID");
      return;
    }

    const previousRoom = socket.data.roomId;

    if (previousRoom) {
      socket.leave(previousRoom);

      io.to(previousRoom).emit("user-count", {
        count: io.sockets.adapter.rooms.get(previousRoom)?.size ?? 0,
      });
    }

    socket.join(roomId);
    socket.data.roomId = roomId;

    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        code: "// Start coding here...",
        language: "javascript",
      });
    }

    socket.emit("room-state", rooms.get(roomId));

    io.to(roomId).emit("user-count", {
      count: io.sockets.adapter.rooms.get(roomId)?.size ?? 0,
    });

    console.log(`${socket.id} joined room ${roomId}`);
  });

  // CODE CHANGE
  socket.on("code-change", (newCode) => {
    const roomId = socket.data.roomId;

    if (
      !roomId ||
      typeof newCode !== "string" ||
      newCode.length > 100000
    ) {
      return;
    }

    const room = rooms.get(roomId);
    if (!room) return;

    room.code = newCode;

    socket.to(roomId).emit("code-update", newCode);
  });
  
  //LANGUAGE UPDATE
  socket.on("language-change", (newLanguage) => {
      const roomId = socket.data.roomId;

      const allowedLanguages = [
        "javascript",
        "python",
        "java",
        "cpp",
      ];

      if (!roomId || !allowedLanguages.includes(newLanguage)) {
        return;
      }

      const room = rooms.get(roomId);
      if (!room) return;

      room.language = newLanguage;

      socket.to(roomId).emit("language-update", newLanguage);
    });
  
  // DISCONNECT
  socket.on("disconnect", () => {
    const roomId = socket.data.roomId;

    if (roomId) {
      const count =
        io.sockets.adapter.rooms.get(roomId)?.size ?? 0;

      io.to(roomId).emit("user-count", { count });
    }

    console.log("User disconnected:", socket.id);
  });
});

server.listen(5000, "127.0.0.1", () => {
  console.log("CodeRoom server running on port 5000");
});
