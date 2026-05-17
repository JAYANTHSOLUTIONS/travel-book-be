import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import User from '../models/User.js'; // Ensure your model matches this relative path

// --- LOCAL EMAIL/PASSWORD STRATEGY ---
passport.use(
  new LocalStrategy(
    { usernameField: 'email', passwordField: 'password' },
    async (email, password, done) => {
      try {
        const user = await User.findOne({ email });
        if (!user) {
          return done(null, false, { message: 'Invalid credentials configured.' });
        }

        // Utilizing the instance comparison method we configured inside our Mongoose Schema
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
          return done(null, false, { message: 'Invalid credentials configured.' });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  )
);

// --- JWT ROUTE SAFEGUARD STRATEGY ---
const jwtOptions = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET,
};

passport.use(
  new JwtStrategy(jwtOptions, async (jwtPayload, done) => {
    try {
      const user = await User.findById(jwtPayload.id).select('-password');
      if (user) {
        return done(null, user); // Injects clean profile data seamlessly into req.user
      }
      return done(null, false);
    } catch (error) {
      return done(error, false);
    }}
  )
);

export default passport;