/**
 * Passport.js Authentication Configuration
 * Handles user signup and login strategies
 */

const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;

const User = require('../model/user');

// Signup strategy - register new users
passport.use('signup', new LocalStrategy({
  usernameField: 'email',
  passwordField: 'password',
  passReqToCallback: true
}, async (req, email, password, done) => {
  try {
    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return done(null, false, { message: 'This email address is already registered' });
    }

    // Create new user
    const newUser = new User({
      email: email.toLowerCase(),
      password: new User().generateHash(password),
      username: req.body.username
    });

    const savedUser = await newUser.save();
    return done(null, savedUser);
  } catch (err) {
    return done(err);
  }
}));

// Login strategy - authenticate existing users
passport.use('login', new LocalStrategy({
  usernameField: 'email',
  passwordField: 'password'
}, async (email, password, done) => {
  try {
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return done(null, false, { message: 'Incorrect email address' });
    }

    if (!user.validPassword(password)) {
      return done(null, false, { message: 'Incorrect password' });
    }

    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

// Serialize user for session
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Deserialize user from session
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

console.log('Passport authentication configured');
