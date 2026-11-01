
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

function getRoomUsers(roomId) {
  const socketIds =
    io.sockets.adapter.rooms.get(roomId) ?? new Set();

  return [...socketIds]
    .map((id) => {
      const client = io.sockets.sockets.get(id);

      if (!client) return null;

      return {
        id: client.id,
        username: client.data.username,
      };
    })
    .filter(Boolean);
}

function emitRoomUsers(roomId) {
  const users = getRoomUsers(roomId);

  io.to(roomId).emit("room-users", users);

  io.to(roomId).emit("user-count", {
    count: users.length,
  });
}

app.get("/", (req, res) => {
  res.send("CodeRoom server is working!");
});

// Socket connection
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // JOIN ROOM
  socket.on("join-room", (data) => {
    const { roomId, username } = data ?? {};

    if (
      typeof roomId !== "string" ||
      !/^[a-zA-Z0-9_-]{1,50}$/.test(roomId) ||
      typeof username !== "string" ||
      !username.trim() ||
      username.trim().length > 24
    ) {
      socket.emit("room-error", "Invalid room ID or username");
      return;
    }

    const previousRoom = socket.data.roomId;

    if (previousRoom) {
      socket.leave(previousRoom);
      emitRoomUsers(previousRoom);
    }

    socket.data.username = username.trim();
    socket.data.roomId = roomId;

    socket.join(roomId);

    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        code: "// Start coding here...",
        language: "javascript",
      });
    }

    socket.emit("room-state", rooms.get(roomId));

    emitRoomUsers(roomId);

    console.log(
      `${socket.data.username} joined room ${roomId}`
    );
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
      emitRoomUsers(roomId);
    }

    console.log(
      `${socket.data.username || "Unknown user"} disconnected`
    );
  });

});

server.listen(5000, "127.0.0.1", () => {
  console.log("CodeRoom server running on port 5000");
});
