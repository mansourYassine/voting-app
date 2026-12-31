import { createServer } from "node:http";
import app from "./index.js";
import { initSocket } from "./socket/index.js";

const httpServer = createServer(app);
initSocket(httpServer);

const PORT = 3000;
httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running on port ${PORT}`);
});
