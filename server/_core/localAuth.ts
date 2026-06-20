import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import type { Express, Request, Response } from "express";
import * as db from "../db";
import { getSessionCookieOptions } from "./cookies";
import { ENV } from "./env";
import { sdk } from "./sdk";

/**
 * Local login is a self-contained sign-in flow used when no external OAuth
 * portal (`OAUTH_SERVER_URL`) is configured, so the app can run standalone for
 * local development and demos. It signs in a single local user and issues the
 * same session cookie the OAuth callback would.
 */
export function isLocalAuthEnabled(): boolean {
  if (process.env.ENABLE_LOCAL_AUTH === "true") return true;
  if (process.env.ENABLE_LOCAL_AUTH === "false") return false;
  return ENV.oAuthServerUrl.trim().length === 0;
}

export function registerLocalAuthRoutes(app: Express) {
  if (!isLocalAuthEnabled()) return;

  app.get("/api/auth/local-login", async (req: Request, res: Response) => {
    try {
      const openId = ENV.ownerOpenId || "local-user";
      const name = "Local User";

      await db.upsertUser({
        openId,
        name,
        email: null,
        loginMethod: "local",
        lastSignedIn: new Date(),
      });

      const sessionToken = await sdk.createSessionToken(openId, {
        name,
        expiresInMs: ONE_YEAR_MS,
      });

      const cookieOptions = getSessionCookieOptions(req);
      res.cookie(COOKIE_NAME, sessionToken, {
        ...cookieOptions,
        maxAge: ONE_YEAR_MS,
      });

      res.redirect(302, "/");
    } catch (error) {
      console.error("[LocalAuth] Login failed", error);
      res.status(500).json({ error: "Local login failed" });
    }
  });
}
