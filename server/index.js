import { createApp } from './app.js';
import { createDatabase } from './config/database.js';
import { updateItem } from './controllers/catalogController.js';

function detectAI(req, res, next) {
  const ua = req.headers["user-agent"] || "";

  const patterns = [
    /GPTBot/i,
    /ChatGPT-User/i,
    /OAI-SearchBot/i,
    /ClaudeBot/i,
    /Claude-User/i,
    /Google-Extended/i
  ];

  const match = patterns.find(pattern => pattern.test(ua));

  if (match) {
    console.log("AI-related request detected:", {
      agent: match.toString(),
      ip: req.ip,
      path: req.originalUrl
    });
  }

  next();
}



const port = Number(process.env.API_PORT ?? 3001);
const database = createDatabase();
const app = createApp(database);

app.use(detectAI);

void updateItem().catch((error) => {
  console.error('Could not log the updated item:', error);
});

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`Arcade API listening on http://127.0.0.1:${port}`);
});

let isShuttingDown = false;

function shutdown() {
  if (isShuttingDown) return;
  isShuttingDown = true;

  server.close((error) => {
    database.close();
    if (error) {
      console.error('API server shutdown failed:', error);
      process.exitCode = 1;
    }
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
