const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const errorHandler = require("./middlewares/error.middleware");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { connectRedis } = require("./config/redis");

dotenv.config();
connectDB();
connectRedis();

const app = express();
app.use(helmet()); // secure headers
app.use(express.json());
app.use(errorHandler);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP
  message: "Too many requests from this IP, please try again later."
});

app.use(limiter);

app.use("/api/auth", require("./routes/auth.routes"));

app.get("/health", (req, res) => {
  res.json({ status: "Auth Service Running" });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
  console.log(`Auth Service running on port ${PORT}`)
);
