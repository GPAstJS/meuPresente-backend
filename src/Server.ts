import { join } from "node:path";
import { Configuration } from "@tsed/di";
import { application } from "@tsed/platform-http";
import "@tsed/platform-log-request";
import "@tsed/platform-express"; 
import "@tsed/ajv";
import { config } from "./config/index";
import * as rest from "./controllers/index";
import * as express from "express"; // Importando express para usar middlewares

@Configuration({
  ...config,
  multer: {
    dest: "uploads",  // Diretório onde os arquivos serão armazenados
    limits: {
      fieldSize: 1028,
      fileSize: 10280000,
    },
  },
  acceptMimes: ["application/json"],
  httpPort: process.env.PORT || 8083,
  httpsPort: false, 
  disableComponentsScan: true,
  ajv: {
    returnsCoercedValues: true,
  },
  mount: {
    "/": [...Object.values(rest)],
  },
  middlewares: [
    "cors",
    "cookie-parser",
    "compression",
    "method-override",
    "json-parser",
    { use: "urlencoded-parser", options: { extended: true } },
  ],
  views: {
    root: join(process.cwd(), "../views"),
    extensions: {
      ejs: "ejs",
    },
  },
  exclude: ["**/*.spec.ts"],
})
export class Server {
  protected app = application();

  $beforeRoutesInit(): void {
    // Serve arquivos estáticos da pasta "uploads" fora do src/
    this.app.use("/uploads", express.static(join(process.cwd(), "uploads")));
  }
}
