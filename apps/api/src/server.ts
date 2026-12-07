import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { domainRouter } from './routes/domains';
import { registerDomainPaid, renewDomainPaid, transferDomainPaid } from './routes/domain-writes';
import { rentalRouter } from './routes/rentals';
import { paymentRouter } from './routes/payments';
import { invoiceRouter } from './routes/invoices';
import { receiptsRouter } from './routes/receipts';
import { sessionsRouter } from './routes/sessions';
import { healthRouter } from './routes/health';
import { userRouter } from './routes/users';
import { passkeysRouter } from './routes/passkeys';
import { adminRouter } from './routes/admin';
import { toolsRouter } from './routes/tools';
import { hostingRouter } from './routes/hosting';
import { ordersRouter } from './routes/orders';
import { promosRouter } from './routes/promos';
import { agentRouter } from './routes/agent';
import { agentRunner } from './services/agent-runner';
import ticketsRouter from './routes/tickets';
import { createRateLimiter } from './middleware/rate-limiter';
import { idempotencyMiddleware } from './middleware/idempotency';
import { requireAuth, requireStaff } from './middleware/auth';

const app = express();
const PORT = Number(process.env.PORT || 4000);
app.set('trust proxy', 1);

const extraOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((s) => s.trim().replace(/\/$/, ''))
  .filter(Boolean);

const defaultOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001',
  'https://oneallhost.com',
  'https://www.oneallhost.com',
  'https://admin.oneallhost.com',
  'https://api.oneallhost.com',
  'https://oneallhost.vercel.app',
];

function originAllowed(origin?: string | null): boolean {
  if (!origin) return true;
  const clean = origin.replace(/\/$/, '');
  if (extraOrigins.includes('*')) return true;
  if (defaultOrigins.includes(clean) || extraOrigins.includes(clean)) return true;
  try {
    const host = new URL(clean).hostname;
    if (host === 'oneallhost.com' || host.endsWith('.oneallhost.com')) return true;
    if (host.endsWith('.vercel.app') && host.includes('oneallhost')) return true;
    if (host.endsWith('.onrender.com') && host.includes('oneallhost')) return true;
  } catch {
    return false;
  }
  return false;
}

app.use(cors({
  origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) =>
    callback(null, originAllowed(origin)),
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Idempotency-Key', 'X-Webhook-Secret'],
  maxAge: 86400,
}));
app.options('*', cors());

app.use(express.json({ limit: '256kb' }));
app.use(idempotencyMiddleware);
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
app.use(createRateLimiter({ maxRequests: 120, windowMs: 60 * 1000 }));

function requireAuthForDomainWrites(req: Request, res: Response, next: NextFunction): void {
  const path = req.path || '';
  const publicRead =
    req.method === 'GET' &&
    (path.startsWith('/search') ||
      path.startsWith('/whois') ||
      path.startsWith('/dns/probe') ||
      path.startsWith('/provider-status'));
  if (publicRead) {
    next();
    return;
  }
  void requireAuth(req, res, next);
}

const v1Router = express.Router();
v1Router.use('/users', userRouter);
v1Router.use('/auth/passkeys', passkeysRouter);
v1Router.use('/sessions', sessionsRouter);
v1Router.use('/admin', requireStaff, adminRouter);
v1Router.post('/domains/register', requireAuth, registerDomainPaid);
v1Router.post('/domains/renew', requireAuth, renewDomainPaid);
v1Router.post('/domains/transfer', requireAuth, transferDomainPaid);
v1Router.use('/domains', requireAuthForDomainWrites, domainRouter);
v1Router.use('/tools', createRateLimiter({ maxRequests: 30, windowMs: 60 * 1000 }), toolsRouter);
v1Router.use('/rentals', rentalRouter);
v1Router.use('/payments', paymentRouter);
v1Router.use('/orders', ordersRouter);
v1Router.use('/invoices', invoiceRouter);
v1Router.use('/receipts', receiptsRouter);
v1Router.use('/health', healthRouter);
v1Router.use('/hosting', hostingRouter);
v1Router.use('/tickets', ticketsRouter);
v1Router.use('/promos', promosRouter);
v1Router.use('/agent', agentRouter);

app.use('/api/v1', v1Router);
app.use('/api', v1Router);

app.get('/', (_req: Request, res: Response) => {
  res.json({ name: 'Oneallhost Backend API Gateway', version: '1.4.2', current_version: 'v1' });
});

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'An internal server error occurred.'
      : err.message || 'Internal Server Error',
  });
});

if (process.env.NODE_ENV !== 'test') {
  agentRunner.startBackgroundLoop();
  app.listen(PORT, () => console.log(`[Oneallhost API] v1 on 0.0.0.0:${PORT}`));
}
export default app;
