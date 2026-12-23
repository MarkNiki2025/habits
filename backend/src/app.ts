import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "./api/auth/auth.routes.js";
import habitsRoutes from "./api/habits/habits.routes.js";
import checkInsRoutes from "./api/checkins/checkins.routes.js";
import statsRoutes from "./api/stats/stats.routes.js";
import { authRateLimit } from "./shared/middlewares/rateLimit.js";
import { errorHandler } from "./shared/middlewares/errorHandler.js";
import { env } from "./shared/config/environment.config.js";
import { openApiDocument } from "./api/openapi.js";

const app = express();
app.get("/api/docs", (_req, res) => {
  res.type("html").send(`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Habit Tracker API — Swagger UI</title>
    <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.35.0/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="https://unpkg.com/swagger-ui-dist@5.35.0/swagger-ui-bundle.js"></script>
    <script>SwaggerUIBundle({ url: "/api/docs/openapi.json", dom_id: "#swagger-ui", withCredentials: true });</script>
  </body>
</html>`);
});
app.get("/api/docs/openapi.json", (_req, res) => res.json(openApiDocument));
const clientUrl = env.CLIENT_URL;

app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", clientUrl);
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.header("Access-Control-Allow-Headers", "Content-Type,Authorization");

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  next();
});

app.use("/api/v1/auth/login", authRateLimit);
app.use("/api/v1/auth/register", authRateLimit);
app.use("/api/v1/auth/refresh", authRateLimit);
app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/habits", checkInsRoutes);
app.use("/api/v1/habits", statsRoutes);
app.use("/api/v1/habits", habitsRoutes);
app.use(errorHandler);
export default app;


