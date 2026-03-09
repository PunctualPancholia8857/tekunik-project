// explain  every line of code below.

const express = require('express');
const cors = require('cors');

// Importing route handlers for different API endpoints related to contact, web projects, and mobile projects.
const contactRoutes = require('./routes/contact');
const webProjectRoutes = require('./routes/webProject');
const mobileProjectRoutes = require('./routes/mobileProject');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// 
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/contact', contactRoutes);
app.use('/api/web-project', webProjectRoutes);
app.use('/api/mobile-project', mobileProjectRoutes);


app.use(notFound);
app.use(errorHandler);

module.exports = app;
