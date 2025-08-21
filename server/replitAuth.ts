import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";
import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

if (!process.env.REPLIT_DOMAINS && process.env.NODE_ENV === 'production') {
  console.warn("Warning: REPLIT_DOMAINS not provided. Authentication may not work correctly.");
}

const getOidcConfig = memoize(
  async () => {
    const clientId = process.env.REPL_ID || (process.env.NODE_ENV === 'development' ? 'dev-client-id' : '');
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      clientId
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  
  // Generate a secure session secret if not provided
  const sessionSecret = process.env.SESSION_SECRET || `session-secret-${process.env.REPL_ID || 'dev-client-id'}-${Date.now()}`;
  
  return session({
    secret: sessionSecret,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: sessionTtl,
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function upsertUser(
  claims: any,
) {
  // Only allow Alianza team members (specific emails) to access dashboard
  const alianzaTeamEmails = [
    "marcos@alianza.org",
    "admin@alianza.org",
    "team@alianza.org"
  ];
  
  // Also allow common development emails and your current email
  const allowedDevelopmentEmails = [
    ...alianzaTeamEmails,
    "kevin@topdoerr.com"
  ];
  
  const isAlianzaTeam = allowedDevelopmentEmails.includes(claims["email"]) || 
    claims["email"]?.includes("@alianzacenter.org") || 
    claims["email"]?.includes("@topdoerr.com");
  
  await storage.upsertUser({
    id: claims["sub"],
    email: claims["email"],
    firstName: claims["first_name"],
    lastName: claims["last_name"],
    profileImageUrl: claims["profile_image_url"],
    isAlianzaTeam,
  });
}

export async function setupAuth(app: Express) {
  // Skip auth setup in deployment if required env vars are missing
  if (!process.env.REPLIT_DOMAINS && process.env.REPLIT_DEPLOYMENT === '1') {
    console.log("Skipping auth setup in deployment - missing required environment variables");
    // Add basic auth routes that redirect to login
    app.get("/api/login", (req, res) => res.redirect("/"));
    app.get("/api/logout", (req, res) => res.redirect("/"));
    app.get("/api/callback", (req, res) => res.redirect("/"));
    return;
  }

  app.set("trust proxy", 1);
  app.use(getSession());
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user = {};
    updateUserSession(user, tokens);
    await upsertUser(tokens.claims());
    verified(null, user);
  };

  const domains = process.env.REPLIT_DOMAINS?.split(",") || [];
  for (const domain of domains) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`,
      },
      verify,
    );
    passport.use(strategy);
  }
  
  // Also register for localhost in development
  if (process.env.NODE_ENV === 'development') {
    const devStrategy = new Strategy(
      {
        name: `replitauth:localhost`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `http://localhost:5000/api/callback`,
      },
      verify,
    );
    passport.use(devStrategy);
  }

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      successReturnToOrRedirect: "/dashboard",
      failureRedirect: "/api/login",
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout(() => {
      res.redirect(
        client.buildEndSessionUrl(config, {
          client_id: process.env.REPL_ID || (process.env.NODE_ENV === 'development' ? 'dev-client-id' : ''),
          post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
        }).href
      );
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  // Bypass authentication in development
  if (process.env.NODE_ENV === 'development') {
    return next();
  }
  // ...existing code...
  const user = req.user as any;
  if (!req.isAuthenticated() || !user?.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }
  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};



export const isAlianzaTeam: RequestHandler = async (req, res, next) => {
  // Bypass team check in development
  if (process.env.NODE_ENV === 'development') {
    return next();
  }
  // ...existing code...
  if (!req.isAuthenticated()) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const user = req.user as any;
  const userId = user.claims.sub;
  try {
    const userRecord = await storage.getUser(userId);
    if (!userRecord?.isAlianzaTeam) {
      return res.status(403).json({ message: "Access denied - Alianza team members only" });
    }
    next();
  } catch (error) {
    console.error("Error checking user permissions:", error);
    res.status(500).json({ message: "Error checking user permissions" });
    return;
  }
};