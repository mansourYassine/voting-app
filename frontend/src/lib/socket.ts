import { io } from 'socket.io-client'

const serverPort = import.meta.env.SERVER_PORT;

export const socket = io(`http://localhost:${serverPort}`, { autoConnect: false });