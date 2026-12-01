const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const players = {};

io.on("connection", (socket) => {
  console.log("Hráč sa pripojil:", socket.id);

  players[socket.id] = {
    x: 0,
    z: 0,
    rotation: 0
  };

  socket.emit("currentPlayers", players);
  socket.broadcast.emit("newPlayer", {
    id: socket.id,
    ...players[socket.id]
  });

  socket.on("move", (data) => {
    if (!players[socket.id]) return;

    players[socket.id] = {
      x: Math.max(-7, Math.min(7, Number(data.x) || 0)),
      z: Math.max(-10000, Math.min(10000, Number(data.z) || 0)),
      rotation: Number(data.rotation) || 0
    };

    socket.broadcast.emit("playerMoved", {
      id: socket.id,
      ...players[socket.id]
    });
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
    io.emit("playerDisconnected", socket.id);
    console.log("Hráč odišiel:", socket.id);
  });
});

app.get("/", (req, res) => {
  res.send("Multiplayer server funguje!");
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log("Server beží na porte " + PORT);
});
