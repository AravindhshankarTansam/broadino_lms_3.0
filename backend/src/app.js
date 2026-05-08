const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const csrf = require('csurf');
require('dotenv').config();

const { PUBLIC_DIR } = require("./config/path"); 
const courseRoutes = require('./modules/course/course.routes');
const categoryRoutes = require('./modules/courseCategory/category.routes');
const moduleRoutes = require('./modules/courseModules/modules.routes');
const chapterRoutes = require('./modules/chapters/chapter.routes');
const quizRoutes = require('./modules/quiz/quiz.routes');
const organizationRoutes = require('./modules/organization/organization.routes');
const subgroupRoutes = require('./modules/subgroup/subgroup.routes');

const sessionMiddleware = require('./config/session');
const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/user/user.routes');

const materialRoutes = require('./modules/material/material.routes');
const enrollmentRoutes = require('./modules/enrollment/enrollment.routes');
const progressRoutes = require('./modules/progress/progress.routes');

const errorMiddleware = require('./middleware/error.middleware');
const { globalLimiter } = require('./middleware/rateLimit.middleware');

const app = express();

app.set('trust proxy', 1);

// Security headers
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy:false,
    frameguard:false,
  })
);

//  PUBLIC IMAGES ONLY
app.use("/public-images", express.static(PUBLIC_DIR));

// app.use("/scorm", express.static(SCORM_DIR));

// Body parser
app.use(express.json());

// CORS
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://192.168.1.79:3000',
];

app.use(
  cors({
    origin: (origin, callback) => {
      //  allow requests with no origin (SCORM, mobile apps, curl, iframe cases)
      if (!origin) return callback(null, true);

      //  allow known frontend
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      //  IMPORTANT: DO NOT BLOCK HARD
      // Instead allow but log (prevents SCORM break)
      console.warn(" CORS allowed (fallback):", origin);
      return callback(null, true);
    },
    credentials: true,
  })
);


app.options(/.*/, cors());
// Rate limiter
app.use(globalLimiter);

// Session
app.use(sessionMiddleware);

// CSRF
const csrfProtection = csrf();

app.use((req, res, next) => {
  if (req.path.startsWith('/auth/login')) return next();
  if (req.path.startsWith('/progress/complete')) return next();

  if (req.path === '/csrf-token') {
    return csrfProtection(req, res, next);
  }

  if (req.method === 'GET') return next();

  return csrfProtection(req, res, next);
});

// CSRF token route
app.get('/csrf-token', csrfProtection, (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

// Routes
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/courses', courseRoutes);
app.use('/categories', categoryRoutes);
app.use('/modules', moduleRoutes);
app.use('/chapters', chapterRoutes);
app.use('/quiz', quizRoutes); 
app.use('/organizations', organizationRoutes);
app.use('/subgroups', subgroupRoutes);
app.use('/material', materialRoutes); 
app.use('/enrollments', enrollmentRoutes);
app.use('/progress', progressRoutes);


// Root
app.get('/', (req, res) => {
  res.json({ message: 'Broadino LMS API is running' });
});

// Error handler
app.use(errorMiddleware);

module.exports = app;