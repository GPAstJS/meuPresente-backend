import {
  Controller,
  Post,
  BodyParams,
  Inject,
  UseBefore,
  Context,
  Get,
  Delete,
  PathParams,
} from "@tsed/common";

import * as fs from 'fs';

import { MultipartFile, PlatformMulterFile, Req } from "@tsed/platform-http";

import { HeaderParams } from "@tsed/common";

import * as jwt from "jsonwebtoken";

import { EventService } from "../services/EventService";

import { AuthMiddleware } from "../middlewares/validateToken";
import { IEventType } from "../types/userTypes";
import { join } from "path";

@Controller("/events")
export class EventController {
  @Inject()
  private eventService: EventService;

  @Post("/store")
  async store(
    @BodyParams()
    eventData: {
      postalCode: string;
      name: string;
      date: string;
      inviteLink: string;
      tag: string;
    },

    @HeaderParams() headerParams: any
  ) {
    try {
      console.log("eventData: ", eventData);
      const token = headerParams.authorization
        .slice(7, headerParams.authorization.length)
        .trim();
      const secretKey = process.env.JWT_SECRET;

      console.log("Token do usuário:", token);
      const decoded: any = jwt.verify(token, secretKey);
      console.log("Token decodificado:", decoded);

      // Passa o ID do usuário decodificado para o serviço
      const response = await this.eventService.store({
        ...eventData,
        authorId: decoded.id,
      });

      return response;
    } catch (error) {
      console.error("Erro ao criar evento:", error);
      throw new Error("Erro ao processar o evento.");
    }
  }

  @Get("/getEvents")
  @UseBefore(AuthMiddleware)
  async getEvents(
    @HeaderParams() header: any,
    @Context("authorId") authorId: Context
  ) {
    const result = await this.eventService.getEventsById(authorId);

    console.log("authorId: ", authorId);

    return { message: "Eventos encontrados: ", result };
  }

  // @Delete(`/delete/:authorId`)
  // async deleteEventById (@PathParams("authorId") authorId: number) {
  //     try {

  //         const response = await this.eventService.deleteEventById(authorId);
  //         return response;
  //     } catch (error) {
  //         console.error("Erro ao deletar evento:", error);
  //         throw new Error("Erro ao deletar evento");
  //     }
  // }

  @Delete(`/delete/:authorId`)
  async deleteEventsById(@PathParams("authorId") authorId: number) {
    const response = await this.eventService.deleteEventsById(authorId);

    return response;
  }

  @Post("/storeNew")
  @UseBefore(AuthMiddleware)
  async storeNew(
    @BodyParams() eventData: IEventType,
    @Context("authorId") authorId: Context,
    @MultipartFile("arquivo") file: PlatformMulterFile
  ) {
    try {
      console.log("file: ", file);
  
      if (file) {
        // Gerar um nome único para o arquivo
        const fileName = `${Date.now()}-${file.originalname}`;
  
        // Salvar o arquivo com o novo nome na pasta 'uploads'
        const filePath = join("uploads", fileName);
  
        // Atualizar o campo 'background' com o nome do arquivo
        eventData.background = fileName;
  
        // Mover o arquivo para o destino final
        await fs.promises.rename(file.path, filePath);
  
        console.log("eventData: ", eventData);
  
        const response = await this.eventService.storeNew({
          ...eventData,
          authorId,
        });
  
        return response;
      }
    } catch (error) {
      throw new Error("Erro ao processar o evento.");
    }
  }
  
}
