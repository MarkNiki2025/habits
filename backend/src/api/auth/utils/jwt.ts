import  jwt  from "jsonwebtoken";
import { createHash } from "node:crypto";
import { env } from "../../../shared/config/environment.config.js";

const HASH_TYPE = "sha256";

export function signAccess(userId:string):string{
    return jwt.sign({userId},env.JWT_ACCESS_SECRET,{ expiresIn: '15m' });
}

export function signRefresh(userId: string): string {
    return jwt.sign({userId},env.JWT_REFRESH_SECRET,{ expiresIn: '7d' });
}   

export function verifyAccess(token: string): { userId: string } {
    const payload = jwt.verify(token,env.JWT_ACCESS_SECRET);
    if (typeof payload === 'string' || !payload.userId) throw new Error ('Invalid token')
    return {userId: payload.userId as string}
}

export function verifyRefresh(token: string): { userId: string } {
    const payload = jwt.verify(token,env.JWT_REFRESH_SECRET);
    if (typeof payload === 'string' || !payload.userId) throw new Error ('Invalid token')
    return {userId: payload.userId as string}
}


export function hashToken(token: string) {
  return createHash(HASH_TYPE).update(token).digest("hex");
}

