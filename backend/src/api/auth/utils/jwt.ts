import  jwt  from "jsonwebtoken";
import { createHash } from "node:crypto";

export function signAccess(userId:string):string{
    const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
    if (!ACCESS_SECRET) throw new Error('JWT_ACCESS_SECRET is not set');
    return jwt.sign({userId},ACCESS_SECRET,{ expiresIn: '15m' });
}

export function signRefresh(userId: string): string {
    const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
    if (!REFRESH_SECRET) throw new Error('JWT_REFRESH_SECRET is not set');
    return jwt.sign({userId},REFRESH_SECRET,{ expiresIn: '7d' });
}   

export function verifyAccess(token: string): { userId: string } {
    const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
    if (!ACCESS_SECRET) throw new Error('JWT_ACCESS_SECRET is not set');
    const payload = jwt.verify(token,ACCESS_SECRET);
    if (typeof payload === 'string' || !payload.userId) throw new Error ('Invalid token')
    return {userId: payload.userId as string}
}

export function verifyRefresh(token: string): { userId: string } {
    const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
    if (!REFRESH_SECRET) throw new Error('JWT_REFRESH_SECRET is not set');
    const payload = jwt.verify(token,REFRESH_SECRET);
    if (typeof payload === 'string' || !payload.userId) throw new Error ('Invalid token')
    return {userId: payload.userId as string}
}


export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

