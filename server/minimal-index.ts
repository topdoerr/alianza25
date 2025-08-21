import express from "express";
import path from "path";
import fs from "fs";

const app = express();

// Basic middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Basic API endpoints
app.get('/api/donations', (req, res) => {
  res.json([]);
});

app.get('/api/tickets', (req, res) => {
  res.json([]);
});

app.get('/api/event-settings', (req, res) => {
  res.json({
    eventName: "Hispanic Heritage Gala 2025",
    eventDate: "2025-10-15",
    venue: "Winter Park",
    maxCapacity: 300,
    vipPrice: 15000,
    premiumPrice: 10000,
    generalPrice: 5000,
    salesActive: true
  });
});

// Serve static files
function serveStatic() {
  const distPath = path.resolve(import.meta.dirname, "public");
  
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.use("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  } else {
    app.get("*", (req, res) => {
      res.send(`
        <html>
          <body>
            <h1>App Running</h1>
            <p>Server is working but frontend build not found</p>
            <p>Environment: ${process.env.NODE_ENV}</p>
            <p>Port: ${process.env.PORT}</p>
          </body>
        </html>
      `);
    });
  }
}

serveStatic();

const PORT = Number(process.env.PORT) || 5000;
const HOST = "0.0.0.0";

app.listen(PORT, HOST, () => {
  console.log(`${new Date().toLocaleTimeString()} [express] Server listening on http://${HOST}:${PORT}`);
});