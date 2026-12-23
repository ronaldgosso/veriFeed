import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { createServer } from 'node:http';
import rssRoutes from './routes/rss.js';

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.set('trust proxy', 1);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ?? '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  }),
);
app.use(express.json({ limit: '200kb' }));

app.use(
  rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000),
    max: Number(process.env.RATE_LIMIT_MAX ?? 30),
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'too_many_requests' },
  }),
);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'verifeed-server' });
});

app.use('/api/rss', rssRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  const status = err.status ?? 500;
  res.status(status).json({ error: err.message ?? 'internal server error' });
});

const server = createServer(app);
server.listen(PORT, () => {
  console.log(`verifeed-server listening on http://localhost:${PORT}`);
});

export default app;
