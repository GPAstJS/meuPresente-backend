import { Controller, Inject } from "@tsed/di";

import { UseBefore } from "@tsed/platform-middlewares";

import { UserService } from "../services/UserService";

import { AuthMiddleware } from "../middlewares/validateToken";

import { IUserType } from "../types/userTypes";

import { Get, Post, Put } from "@tsed/schema";

import { BodyParams, Context } from "@tsed/platform-params";

import { MultipartFile, PlatformMulterFile } from "@tsed/platform-http";
import { AsaasService } from "../services/AsaasService";
import { BadRequest, Conflict, InternalServerError } from "@tsed/exceptions";

@Controller("/users")
export class UserController {
  @Inject()
  private userService: UserService;

  @Post("/store")
  async store(
    @BodyParams() userData: IUserType,
    @MultipartFile("file") file: PlatformMulterFile
  ) {
    if (file) {
      userData.img = file.path;
    }

    const result = await this.userService.store(userData);

    return result;
  }

  @Get("/index")
  async index() {
    const response = await this.userService.index();

    return response;
  }

  @Put("/update")
  @UseBefore(AuthMiddleware)
  async update(
    @BodyParams() userData: IUserType,
    @Context("authorId") id: number
  ) {
    const response = await this.userService.update(userData, id);

    return response;
  }

  @Post("/reset")
  async reset(@BodyParams() userData: { email: string }) {
    try {
      if (!userData?.email) {
        throw new BadRequest("Email is required.");
      }

      const response = await this.userService.resetPassword(userData);
      return response;
    } catch (error) {
      console.error("Error in reset controller:", error);
      throw new InternalServerError("An unexpected error occurred.");
    }
  }
}
