const passport = require('passport');
const { Strategy } = require('passport-google-oauth20');
const User = require('../models/userModel');
passport.serializeUser((u, d) => d(null, u.id));
passport.deserializeUser(async (id, d) => { try { d(null, await User.byId(id)); } catch (e) { d(e); } });
if (process.env.GOOGLE_CLIENT_ID) {
  passport.use(new Strategy({ clientID: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET, callbackURL: process.env.GOOGLE_CALLBACK_URL },
    async (at, rt, prof, done) => { try { done(null, await User.upsertGoogle(prof.id, prof.displayName, prof.emails?.[0]?.value, prof.photos?.[0]?.value)); } catch (e) { done(e); } }));
}
module.exports = passport;
