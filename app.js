
const express = require('express');
const path = require('path');
const routes = require('./routes/index');

const app = express();

const bodyParser = require('body-parser');

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'pug');

app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Application routes
app.use('/', routes);

module.exports = app;
