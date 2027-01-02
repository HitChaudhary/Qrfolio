import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./config/env";
import { errorHandler, notFound } from "./middleware/error";
import adminRoutes from "./routes/admin";
import authRoutes from "./routes/auth";
import businessRoutes from "./routes/business";
import publicRoutes, { goRouter } from "./routes/public";
import subscriptionRoutes from "./routes/subscription";

const app = express();

// Render/Vercel-style hosting sits behind one proxy: use the real client IP (rate limiting)
if (env.nodeEnv === "production") app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "API is running" });
});
// Root-level health check (Render / uptime monitors). No database or auth involved.
app.get("/health", (_req, res) => {
  res.json({ success: true, message: "QRFolio API is healthy" });
});

app.use("/api/auth", authRoutes);
app.use("/api/business", businessRoutes);
app.use("/api/subscription", subscriptionRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/go", goRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
