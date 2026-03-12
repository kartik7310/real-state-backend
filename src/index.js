import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import logger from './config/logger.js';
import config from './config/config.js';
import connectDB from './config/db.js';
import userRoutes from './routes/userRoutes.js';
import { errorHandler } from './middleware/errorMiddleware.js';

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(helmet());
app.use(cookieParser());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});


app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Real Estate API' });
});

// Routes
app.use('/api/v1/auth', userRoutes);

app.use(errorHandler);

const PORT = config.port;

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT} in ${config.env} mode`);
});
