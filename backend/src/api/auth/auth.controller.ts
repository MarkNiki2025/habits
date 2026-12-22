import type { Request, Response } from "express";
import { login, register, getMe, logout,refresh, updateTimezone } from "./auth.service.js";
import { loginSchema, registerSchema, updateTimezoneSchema } from "./dto/request.dto.js";
import { ACCESS_TIME, REFRESH_TIME } from "./constants.js";
import { apiError } from "../../shared/utils/errors.js";
import { env } from "../../shared/config/environment.config.js";
import { verifyAccess } from "./utils/jwt.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
};

export async function registerController(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json(apiError(
      "VALIDATION_ERROR",
      parsed.error.issues.map((issue) => issue.message).join("; "),
    ));
  }

  const result = await register(parsed.data);

  res.cookie("accessToken", result.accessToken, {
    ...cookieOptions,
    maxAge: ACCESS_TIME,
  });

  res.cookie("refreshToken", result.refreshToken, {
    ...cookieOptions,
    maxAge: REFRESH_TIME,
  });

  return res.status(201).json({ user: result.user });
}

export async function loginController(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json(apiError(
      "VALIDATION_ERROR",
      parsed.error.issues.map((issue) => issue.message).join("; "),
    ));
  }

  const result = await login(parsed.data);

  res.cookie("accessToken", result.accessToken, {
    ...cookieOptions,
    maxAge: ACCESS_TIME,
  });
  res.cookie("refreshToken", result.refreshToken, {
    ...cookieOptions,
    maxAge: REFRESH_TIME,
  });

  return res.json({ user: result.user });
}

export async function meController(req: Request, res: Response) {
  const accessToken = req.cookies?.accessToken;

  if (!accessToken) {
    return res.status(401).json(apiError("UNAUTHENTICATED", "Not authenticated"));
  }

  const user = await getMe(accessToken);
  return res.json({ user });
}

export async function updateTimezoneController(req: Request, res: Response) {
  const accessToken = req.cookies?.accessToken;
  if (!accessToken) return res.status(401).json(apiError("UNAUTHENTICATED", "Not authenticated"));
  const { userId } = verifyAccess(accessToken);
  const parsed = updateTimezoneSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json(apiError("VALIDATION_ERROR", parsed.error.issues.map((issue) => issue.message).join("; ")));
  }
  return res.json({ user: await updateTimezone(userId, parsed.data.timezone) });
}

export async function logoutController(req: Request, res: Response) {
  const refreshToken = req.cookies?.refreshToken;

  if (refreshToken) {
    try {
      await logout(refreshToken);
    } catch {
      // Logout must clear browser cookies even if the token is expired or invalid.
    }
  }

  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);

  return res.status(204).send();
}

export async function refreshController(req: Request, res: Response) {
  const refreshToken = req.cookies?.refreshToken;

  if (!refreshToken) {
    return res.status(401).json(apiError("UNAUTHENTICATED", "Not authenticated"));
  }

  const result = await refresh(refreshToken);

  res.cookie("accessToken", result.accessToken, {
    ...cookieOptions,
    maxAge: ACCESS_TIME,
  });

  res.cookie("refreshToken", result.refreshToken, {
    ...cookieOptions,
    maxAge: REFRESH_TIME,
  });

  return res.json({ user: result.user });
}
