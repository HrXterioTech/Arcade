import express from 'express';
import { errorHandler, apiNotFound } from './middleware/apiErrors.js';
import { createApiRoutes } from './routes/apiRoutes.js';

export function createApp(database) {
  const app = express();

  app.use(express.json({ limit: '16kb' }));
  app.use('/api', createApiRoutes(database));
  app.use('/api', apiNotFound);
  app.use(errorHandler);

  return app;
}
