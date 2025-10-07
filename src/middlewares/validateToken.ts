import { Context, HeaderParams } from "@tsed/platform-params";
import { Middleware } from "@tsed/platform-middlewares";
import jwt from "jsonwebtoken";
import { Unauthorized } from "@tsed/exceptions";

const JWT_SECRET: string = process.env.JWT_SECRET as string;

@Middleware()
export class AuthMiddleware {
  use(
    @HeaderParams("authorization") authHeader: string,
    @Context() ctx: Context
  ) {
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new Unauthorized("Token não fornecido");
    }

    const token = authHeader.slice(7).trim(); // Remove "Bearer " do início

    try {
      const decoded: any = jwt.verify(token, JWT_SECRET);
      ctx.set("authorId", decoded.id); // Define o ID do usuário no contexto
    } catch (error) {
      throw new Unauthorized("Token inválido ou expirado");
    }
  }
}
