import { createUser, findUserByEmail, saveRefreshToken, findUserById,revokeRefreshToken,findActiveRefreshToken} from "./auth.repository.js";
import { LoginDto, RegisterDto } from "./dto/auth.dto.js";
import { comparePassword, hashPassword } from "./utils/password.js";
import { verifyAccess, hashToken,verifyRefresh,signAccess,signRefresh } from "./utils/jwt.js";
import { REFRESH_TIME } from "./constants.js";

export async function register(data:RegisterDto) {
    const { email, password, ...userData } = data;
    if (await findUserByEmail(email)) throw new Error ("Email is present");

    const passwordHash = await hashPassword(password);
    const newUser = await createUser({...userData,email,passwordHash}); 
    const accessToken = signAccess(newUser.id);
    const refreshToken = signRefresh(newUser.id);
    await saveRefreshToken(
        newUser.id,
        hashToken(refreshToken),
        new Date(Date.now() + REFRESH_TIME),
    );

    const {passwordHash: _,  ...userWithoutHash } = newUser;
    return { user: userWithoutHash, accessToken, refreshToken}
}

export async function login (data:LoginDto) {
    const {email,password} = data;
    const user = await findUserByEmail(email);
    if (!user) {
        throw new Error("Invalid email or password");
    }

    const isCorrect = await comparePassword(password,user.passwordHash);
    if(!isCorrect) {
        throw new Error("Invalid email or password");
    }

    const accessToken = signAccess(user.id);
    const refreshToken = signRefresh(user.id);
    
    await saveRefreshToken(
        user.id,
        hashToken(refreshToken),
        new Date(Date.now() + REFRESH_TIME),
    );

    const { passwordHash: _, ...userWithoutHash } = user;
    return { user: userWithoutHash, accessToken, refreshToken };
} 

export async function getMe(accessToken:string) {
    const { userId } = verifyAccess(accessToken);
    const user = await findUserById(userId);

    if (!user) throw new Error("User not found");

    const { passwordHash: _, ...safeUser } = user;
    return safeUser;
}

export async function logout(refreshToken: string) {
    verifyRefresh(refreshToken);
    const tokenHash = hashToken(refreshToken);
    if (await findActiveRefreshToken(tokenHash)) {
        await revokeRefreshToken(tokenHash);
    }
}