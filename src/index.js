import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import logger from './config/logger.js';
import config from './config/config.js';
import connectDB from './config/db.js';
import userRoutes from './routes/userRoutes.js';
import propertyRoutes from './modules/properties/routes/propertyRoutes.js';
import adminRoutes from './modules/admin/routes/dashbaordSummary.js';
import leadRoutes from './routes/lead.routes.js';
import { errorHandler } from './middleware/errorMiddleware.js';

// Connect to Database
connectDB();

const app = express();

// Middleware
app.use(helmet());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const corsOptions = {
  origin: config.clientUrl, // frontend URL
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  credentials: true
};

app.use(cors(corsOptions));
// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url} - Origin: ${req.headers.origin}`);
  next();
});


app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Real Estate API' });
});

// Routes
app.use('/api/v1/auth', userRoutes);
app.use('/api/v1/properties', propertyRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/leads', leadRoutes);

app.use(errorHandler);

const PORT = config.port;

app.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT} in ${config.env} mode`);
});
