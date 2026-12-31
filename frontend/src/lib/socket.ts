import { io } from "socket.io-client";
import { SERVER_BASE_URL } from "../config";

export const socket = io(SERVER_BASE_URL, { autoConnect: false });
