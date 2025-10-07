import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken'
import { Injectable } from "@tsed/di";
import { BodyParams } from "@tsed/platform-params";

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaClient) {}

  async authenticate(
    @BodyParams() userData: { email: string; password: string }
  ): Promise<{ message: string; token?: string }> {
    const user = await this.prisma.user.findUnique({
      where: { email: userData.email },
    });

    if (!user) {
      return { message: "Invalid email or password!" };
    }

    const isPasswordValid = await bcrypt.compare(
      userData.password,
      user.password
    );

    if (!isPasswordValid) {
      return { message: "Invalid email or password!" };
    }

    const secret = process.env.JWT_SECRET || "fallbackSecret";
    const token = jwt.sign({ id: user.id}, secret, { expiresIn: "1h" } );

    return { message: "Authenticated successfully!", token };
  }
}
