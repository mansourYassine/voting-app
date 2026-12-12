import cookieParser from 'cookie-parser';
import express from 'express';
import cors from 'cors';
import traineesRouter from './routes/trainees.route.js';

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.use('/api/trainee', traineesRouter);

export default app;