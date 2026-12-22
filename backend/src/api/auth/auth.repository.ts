import { db } from "../../shared/config/db.js";

export async function findUserByEmail(email: string) {
    return db.user.findUnique({ where: { email } });
}

export async function createUser(data: {
    email: string;
    name: string;
    passwordHash: string;
    timezone: string;
})  {
    return db.user.create({data})
}


export async function findUserById(id: string) {
  return db.user.findUnique({ where: { id } });
}

export async function updateUserTimezone(id: string, timezone: string) {
  return db.user.update({ where: { id }, data: { timezone } });
}

export async function saveRefreshToken(
  userId: string,
  tokenHash: string,
  expiresAt: Date,
) {
  return db.refreshToken.create({
    data: { userId, tokenHash, expiresAt },
  });
}

export async function findActiveRefreshToken(tokenHash: string) {
  return db.refreshToken.findFirst({
    where: {
      tokenHash,
      revokedAt: null,
      expiresAt: { gt: new Date() },
    },
  });
}

export async function revokeRefreshToken(tokenHash: string) {
  return db.refreshToken.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export async function rotateRefreshToken(oldTokenHash: string, userId: string, newTokenHash: string, expiresAt: Date) {
  return db.$transaction(async (tx) => {
    const revoked = await tx.refreshToken.updateMany({
      where: { tokenHash: oldTokenHash, userId, revokedAt: null, expiresAt: { gt: new Date() } },
      data: { revokedAt: new Date() },
    });
    if (revoked.count !== 1) return false;

    await tx.refreshToken.create({ data: { userId, tokenHash: newTokenHash, expiresAt } });
    return true;
  });
}
