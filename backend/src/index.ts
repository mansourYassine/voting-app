import cookieParser from 'cookie-parser';
import express from 'express';
import cors from 'cors';
import { errorHandler } from './middlewares/error.middleware.js';
import { CLIENT_ORIGINS } from './config.js';
import committeesRouter from './routes/committees.route.js';
import traineesRouter from './routes/trainees.route.js';
import votingRouter from './routes/voting.route.js';
import login, { logout, me, refresh } from './controllers/auth.controller.js';
import { authenticate } from './middlewares/auth.middleware.js';
import { validateBody } from './middlewares/validation.middleware.js';
import { loginSchema } from './validations/auth.validation.js';
import { UPLOADS_ROOT } from './utils/uploads.js';

const app = express();

app.use(cors({
    origin: CLIENT_ORIGINS,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Public so the unauthenticated display screen can load trainee photos.
app.use(
    '/uploads',
    express.static(UPLOADS_ROOT, {
        setHeaders: (res) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
        },
    })
);

app.post('/auth/login', validateBody(loginSchema) , login);
app.post('/auth/refresh', refresh);
app.post('/auth/logout', logout);
app.get('/auth/me', authenticate, me);

app.use('/api/trainee', traineesRouter);
app.use('/api/committee', committeesRouter);
app.use('/api/voting', votingRouter);
app.use(errorHandler);

export default app;