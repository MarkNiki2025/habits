import { createUser, findUserByEmail, saveRefreshToken, findUserById,revokeRefreshToken,findActiveRefreshToken,rotateRefreshToken,updateUserTimezone} from "./auth.repository.js";
import type { LoginRequestDto, RegisterRequestDto } from "./dto/request.dto.js";
import type { AuthUserResponseDto } from "./dto/response.dto.js";
import { comparePassword, hashPassword } from "./utils/password.js";
import { verifyAccess, hashToken,verifyRefresh,signAccess,signRefresh } from "./utils/jwt.js";
import { REFRESH_TIME } from "./constants.js";
import { HttpError } from "../../shared/utils/errors.js";

function toAuthUser(user: {
  id: string;
  email: string;
  name: string;
  timezone: string;
  createdAt: Date;
}): AuthUserResponseDto {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    timezone: user.timezone,
    createdAt: user.createdAt.toISOString(),
  };
}

export async function register(data:RegisterRequestDto) {
    const { email, password, ...userData } = data;
    if (await findUserByEmail(email)) throw new HttpError(409, "Email is already registered");

    const passwordHash = await hashPassword(password);
    const newUser = await createUser({...userData,email,passwordHash}); 
    const accessToken = signAccess(newUser.id);
    const refreshToken = signRefresh(newUser.id);
    await saveRefreshToken(
        newUser.id,
        hashToken(refreshToken),
        new Date(Date.now() + REFRESH_TIME),
    );

    return { user: toAuthUser(newUser), accessToken, refreshToken}
}

export async function login (data:LoginRequestDto) {
    const {email,password} = data;
    const user = await findUserByEmail(email);
    if (!user) {
        throw new HttpError(401, "Invalid email or password");
    }

    const isCorrect = await comparePassword(password,user.passwordHash);
    if(!isCorrect) {
        throw new HttpError(401, "Invalid email or password");
    }

    const accessToken = signAccess(user.id);
    const refreshToken = signRefresh(user.id);
    
    await saveRefreshToken(
        user.id,
        hashToken(refreshToken),
        new Date(Date.now() + REFRESH_TIME),
    );

    return { user: toAuthUser(user), accessToken, refreshToken };
} 

export async function getMe(accessToken:string) {
    const { userId } = verifyAccess(accessToken);
    const user = await findUserById(userId);

    if (!user) throw new HttpError(401, "Not authenticated");

    return toAuthUser(user);
}

export async function updateTimezone(userId: string, timezone: string) {
  const user = await updateUserTimezone(userId, timezone);
  return toAuthUser(user);
}

export async function logout(refreshToken: string) {
    verifyRefresh(refreshToken);
    const tokenHash = hashToken(refreshToken);
    if (await findActiveRefreshToken(tokenHash)) {
        await revokeRefreshToken(tokenHash);
    }
}

export async function refresh(refreshToken: string) {
  verifyRefresh(refreshToken);

  const oldTokenHash = hashToken(refreshToken);
  const oldToken = await findActiveRefreshToken(oldTokenHash);

  if (!oldToken) throw new HttpError(401, "Not authenticated");

  const user = await findUserById(oldToken.userId);
  if (!user) throw new HttpError(401, "Not authenticated");

  const accessToken = signAccess(user.id);
  const newRefreshToken = signRefresh(user.id);

  const rotated = await rotateRefreshToken(
    oldTokenHash,
    user.id,
    hashToken(newRefreshToken),
    new Date(Date.now() + REFRESH_TIME),
  );
  if (!rotated) throw new HttpError(401, "Not authenticated");

  return {
    user: toAuthUser(user),
    accessToken,
    refreshToken: newRefreshToken,
  };
}
