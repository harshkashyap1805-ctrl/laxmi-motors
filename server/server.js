import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { getHealth } from './controllers/healthController.js';
import { generalApiLimiter } from './middleware/rateLimit.js';
import authRoutes from './routes/authRoutes.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import productRoutes from './routes/productRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import { initializeData, listProducts } from './services/store.js';

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(compression());
app.use(
  cors({
    origin: env.NODE_ENV === 'production' ? [env.CLIENT_URL] : true,
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Serve uploaded shop, product, and certificate photography
app.use('/uploads', express.static(env.UPLOADS_DIR, { maxAge: '7d' }));

// Rate limit API traffic
app.use('/api', generalApiLimiter);

// API Routes
app.get('/api/health', getHealth);
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/settings', settingsRoutes);

// SEO Endpoints
app.get('/robots.txt', (_req, res) => {
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${env.PUBLIC_SITE_URL}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', async (_req, res, next) => {
  try {
    const products = await listProducts({});
    const staticUrls = ['', '/products', '/about', '/gallery', '/contact'];
    const urls = [
      ...staticUrls.map(
        (path) => `<url><loc>${env.PUBLIC_SITE_URL}${path}</loc><changefreq>weekly</changefreq></url>`
      ),
      ...products.map(
        (p) =>
          `<url><loc>${env.PUBLIC_SITE_URL}/products/${p.slug}</loc><changefreq>weekly</changefreq></url>`
      ),
    ];
    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join(
          ''
        )}</urlset>`
      );
  } catch (err) {
    next(err);
  }
});

// 404 handler for API routes
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  const status = err.status || (err.message?.includes('Only JPG') ? 400 : 500);
  if (env.NODE_ENV !== 'production') {
    console.error('[API Error]', err);
  }
  res.status(status).json({
    error: status === 500 ? 'Internal server error' : err.message,
  });
});

async function start() {
  await connectDB();
  await initializeData();
  app.listen(env.PORT, () => {
    console.log(`[Server] Laxmi Motors API listening on http://localhost:${env.PORT}`);
  });
}

start().catch((err) => {
  console.error('[Startup Fatal]', err);
  process.exit(1);
});
