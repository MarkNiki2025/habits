import express from "express";
import cookieParser from "cookie-parser";
import authRoutes from "./api/auth/auth.routes.js";
import habitsRoutes from "./api/habits/habits.routes.js";
import checkInsRoutes from "./api/checkins/checkins.routes.js";
import statsRoutes from "./api/stats/stats.routes.js";
import { authRateLimit } from "./shared/middlewares/rateLimit.js";
import { errorHandler } from "./shared/middlewares/errorHandler.js";
import { env } from "./shared/config/environment.config.js";

const app = express();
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

app.use("/api/v1/habits", habitsRoutes);
app.use("/api/v1/habits", checkInsRoutes);
app.use("/api/v1/habits", statsRoutes);
app.use(errorHandler);
export default app;


