import { BodyParams, Controller, Get, Inject, Post, UseBefore } from "@tsed/common";

import { AuthService } from "../services/AuthService";
import { AuthMiddleware } from "../middlewares/validateToken";

@Controller("/auth")
export class AuthController {
  @Inject()
  private authService: AuthService;

  @Get("/check-token")
  @UseBefore(AuthMiddleware)
  checkToken() {
    return {valid: true}
  }

  @Post("/login")
  async authenticate(
    @BodyParams() userData: { email: string; password: string },
  ) {
    const response = await this.authService.authenticate({
      email: userData.email,
      password: userData.password,
    });

    return { message: response.message, response };
  }
}
