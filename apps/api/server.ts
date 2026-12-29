import "./config/env.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import { rateLimit } from "express-rate-limit";
import hpp from "hpp";
import { API_FEATURE, API_VERSION } from "./config/feature.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import { timingMiddleware } from "./middleware/timingMiddleware.js";
import { requetId } from "./middleware/requestIdMiddleware.js";
import { isTrustedFrontend, limiterKey } from "./utils/trustedFrontend.js";

const app = express();

app.set("trust proxy", 1);

//security headers
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "cdnjs.cloudflare.com"],
        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          "cdnjs.cloudflare.com",
          "fonts.googleapis.com",
        ],
        imgSrc: [
          "'self'",
          "data:",
          "res.cloudinary.com",
          "ik.imagekit.io",
          "validator.swagger.io",
          "lh3.googleusercontent.com",
        ],
        fontSrc: ["'self'", "fonts.gstatic.com", "cdnjs.cloudflare.com"],
        connectSrc: ["'self'"],
      },
    },
  }),
);

app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));

app.use(compression());

const allowOrigins = [
  process.env.ADMIN_URL,
  process.env.CLEINT_URL,
  process.env.PRODUCTION_ADMIN_URL,
  process.env.PRODUCTION_CLIENT_URL,

  //ADDING LOCAL for development
  "http://localhost:3000", //apps/web storefront
  "http://localhost:3001", // apps/admin dashboard
  "http://localhost:5173",
  "http://localhost:8001", //ios simulator
  "http://10.0.2.2:8001", //andoid simulator
  "http://10.0.2.2:8000", //andoid emulator direct accusess
].filter(Boolean) as string[];

app.use(
  cors({
    origin: function (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) {
      if (!origin) return callback(null, true);

      if (process.env.NODE_ENV === "development") {
        return callback(null, true);
      }

      if (allowOrigins.includes(origin)) return callback(null, true);
      console.warn(`CORS origin not allowed: ${origin}`);
      return callback(null, false);
    },

    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-type", "Authorization"],
  }),
);

// middleare
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ limit: "2mb", extended: true }));

//one id per request - echoed as X-request-id and in the error evelope
app.use(requetId);

//Server timing on every responses: db s app time and the query count
app.use("/api", timingMiddleware);

// prevent HTTTP paramater pollution
app.use(hpp());

// rate limitor

const apiLimitor = rateLimit({
  windowMs: 15 * 60 * 1000, //15 minutes
  limit: 2000, //limit each ip to 2000 request
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    code: "rate_limited",
    message:
      "Too many request from this address. wait a few minutes and try again",
  },
  keyGenerator: limiterKey,

  skip: (req) => {
    const ip = req.ip || req.socket.remoteAddress || "";
    return (
      ip === "127.0.0.1" ||
      ip === "::1" ||
      ip === "::ffff:127.0.01" ||
      process.env.NODE_ENV === "development" ||
      isTrustedFrontend(req)
    );
  },
});

app.use("/api/", apiLimitor);

app.get("/api/health", (_req: express.Request, res: express.Response) => {
  res.status(200).json({
    ok: true,
    status: "healthy",
    version: API_VERSION,
    features: API_FEATURE,
    uptime: Math.round(process.uptime()),
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

//unknown API routes answer JSON, never Express's HTML "Connot GET"
app.use("/api", notFoundHandler);

//error handler
app.use(errorHandler);

//start the server
const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(
    `Server running in ${process.env.NODE_ENV} mode on port ${PORT} (build ${API_VERSION})`,
  );
});

export default app;
