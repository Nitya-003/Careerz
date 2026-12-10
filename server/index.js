import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import './db.js';
import authRouter from './routes/auth.js';
import profileRouter from './routes/profile.js';
import skillsRouter from './routes/skills.js';
import savedCareersRouter from './routes/savedCareers.js';
import { getJwtSecret } from './middleware/auth.js';

// Fail fast on boot if JWT_SECRET is missing.
getJwtSecret();

const app = express();
const port = Number(process.env.PORT) || 3001;
const clientOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(helmet());
app.use(
  cors({
    origin: clientOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);
app.use('/api/profile', profileRouter);
app.use('/api/skills', skillsRouter);
app.use('/api/saved-careers', savedCareersRouter);

// Generic error handler so malformed JSON or internal errors return clean JSON.
app.use((err, _req, res, _next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
});

app.listen(port, () => {
  console.log(`Careerz API listening on http://localhost:${port}`);
});
