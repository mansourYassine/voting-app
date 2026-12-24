import { createServer } from "node:http";
import app from "./index.js";
import { Server } from "socket.io";

const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {origin: "http://localhost:5173"}
});

const PORT = 3000;

httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});