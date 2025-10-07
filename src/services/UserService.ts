import { PrismaClient, User } from "@prisma/client";
import { AsaasService } from "./AsaasService";
import { Inject, Injectable } from "@tsed/di";
import { IUserType } from "../types/userTypes";
import * as bcrypt from "bcrypt";
import { AuthService } from "./AuthService";
import { InternalServerError, Unauthorized } from "@tsed/exceptions";
import jwt from "jsonwebtoken";
import { MailService } from "./MailService";
import { Conflict, BadRequest } from "@tsed/exceptions"; // para lidar com conflitos e erros de requisição

@Injectable()
export class UserService {
  @Inject()
  private authService: AuthService;
  @Inject()
  private mailService: MailService;
  constructor(private prisma: PrismaClient) {}

  async store(userData: IUserType) {
    const emailAlreadyInUse = await this.prisma.user.findUnique({
      where: { email: userData.email},
    });

    const cpfCnpjAlreadyInUse = await this.prisma.user.findUnique({
      where: {cpfCnpj: userData.cpfCnpj}
    })

    if (emailAlreadyInUse || cpfCnpjAlreadyInUse) {
      throw new Conflict("User already registered!");
    }

    const hash_password = await bcrypt.hash(userData.password, 10);

    await this.prisma.user.create({
      data: {
        ...userData,
        password: hash_password,
        img: userData.img,
      },
    });

    const authenticate = await this.authService.authenticate({
      email: userData.email,
      password: userData.password,
    });

    return {
      message: "User successfully registered!",
      token: authenticate.token,
    };
  }

  async index() {
    const users = await this.prisma.user.findMany();

    if (users.length) {
      return { message: "Following users found: ", users };
    } else {
      return { message: "No users found." };
    }
  }

  async indexById(id: number): User {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id },
      });

      if (user !== null) {
        return user;
      }
    } catch (error) {
      throw new InternalServerError(error);
    }
  }

  async update(userData: IUserType, tokenID: number) {
    const hash_password = await bcrypt.hash(userData.password, 10);

    await this.prisma.user.update({
      where: { id: tokenID },
      data: {
        name: userData.name,
        email: userData.email,
        password: hash_password,
      },
    });

    return { message: "Your data has been updated!" };
  }

  async resetPassword(userData: { email: string }) {
    try {
      const userExists = await this.prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (!userExists) {
        return {message: "This email is not registered!"}
      }
      

      const token = jwt.sign(
        { id: userExists.id },
        process.env.JWT_SECRET || "default_secret",
        { expiresIn: "1h" }
      );


      const resetLink = `http://localhost:3000/reset-password?token=${token}`;

      // Enviar e-mail para o usuário com o link de reset
      await this.mailService.sendMail(
        userData.email,
        "Reset Password",
        "Here is your private link to reset your password:",
        resetLink
      );

      return {
        message:
          "If an account with this email exists, a reset link has been sent.",
      };
    } catch (error) {
      console.error("Error resetting password:", error);
      throw new InternalServerError("An unexpected error occurred.");
    }
  }
}
