import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt, StrategyOptions } from 'passport-jwt';
import { User } from '../models/User';
import { config } from '../config/env';
import { verifyAccessToken } from '../utils/jwt';

const opts: StrategyOptions = {
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: config.jwt.secret,
    algorithms: ['HS256'],
    issuer: config.jwt.issuer,
    audience: config.jwt.audience,
    passReqToCallback: true,
};

passport.use(
    new JwtStrategy(opts, async (req: any, payload: any, done) => {
        try {
            // Get the token from the request
            const token = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
            if (token) {
                // Verify token and check blacklist
                await verifyAccessToken(token);
            }
            const user = await User.findById(payload.userId);
            if (!user) return done(null, false);
            return done(null, user);
        } catch (err) {
            return done(err as Error, false);
        }
    }),
);

export default passport;

// Middleware to authenticate JWT tokens
export const authenticateToken = (req: any, res: any, next: any) => {
    passport.authenticate('jwt', { session: false }, (err: any, user: any) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Authentication error'
            });
        }
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Unauthorized access'
            });
        }
        req.user = user;
        next();
    })(req, res, next);
};

