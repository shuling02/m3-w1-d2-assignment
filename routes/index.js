
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const router = express.Router();
const Registration = mongoose.model('Registration');
const { check, validationResult } = require('express-validator');
const path = require('path');
const auth = require('http-auth');

const basic = auth.basic({
    file: path.join(__dirname, '../users.htpasswd'),
});

// Home page - Simple Kitchen
router.get('/', function(req, res) {
    res.render('index', { title: 'Simple Kitchen' });
});

// Registration page
router.get('/register', function(req, res) {
    res.render('form', { title: 'Registration form' });
});

// Registrants page - protected by authentication
router.get('/registrations', basic.check((req, res) => {
    Registration.find()
        .then((registrations) => {
            res.render('registrants', {
                title: 'Listing registrations',
                registrations
            });
        })
        .catch((err) => {
            console.log(err);
            res.send('Sorry! Something went wrong.');
        });
}));

// Thank-you page
router.get('/thankyou', function(req, res) {
    res.render('thankyou', { title: 'Thank you!' });
});

// Process registration form

// Process registration form
router.post(
    '/register',
    [
        check('name')
            .isLength({ min: 1 })
            .withMessage('Please enter a name'),

        check('email')
            .isLength({ min: 1 })
            .withMessage('Please enter an email'),

        check('username')
            .isLength({ min: 1 })
            .withMessage('Please enter a username'),

        check('password')
            .isLength({ min: 1 })
            .withMessage('Please enter a password')
    ],
    async (req, res) => {

        const errors = validationResult(req);

        if (errors.isEmpty()) {
            try {
                const registration = new Registration(req.body);

                // Generate salt to hash password
                const salt = await bcrypt.genSalt(10);

                // Hash the password
                registration.password = await bcrypt.hash(
                    registration.password,
                    salt
                );

                // Save registration to database
                await registration.save();

                res.redirect('/thankyou');

            } catch (err) {
                console.log(err);
                res.send('Sorry! Something went wrong.');
            }

        } else {
            res.render('form', {
                title: 'Registration form',
                errors: errors.array(),
                data: req.body
            });
        }
    }
);



module.exports = router;
