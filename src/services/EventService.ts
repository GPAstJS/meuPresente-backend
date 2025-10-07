import { Inject, Injectable } from "@tsed/di";
import { PrismaClient } from "@prisma/client";
import { IEventType } from "../types/userTypes";
import { Context } from "@tsed/platform-params";
import { AsaasService } from "./AsaasService";
import { UserService } from "./UserService";
import * as crypto from "crypto";

@Injectable()
export class EventService {
  constructor(private prisma: PrismaClient) {}
  @Inject()
  private asaasService: AsaasService;
  @Inject()
  private userService: UserService;

  async store(eventData: IEventType) {
    const { cpfCnpj } = await this.userService.indexById(eventData.authorId);

    const storeDataEvent = {
      name: eventData.eventName,
      date: eventData.eventDate,
      postalCode: eventData.postalCode,
      authorId: eventData.authorId,
      inviteLink: eventData.inviteLink || null,
      tag: eventData.tag || null,
    };

    const storeAsaasData = {
      name: eventData.eventName,
      cpfCnpj,
    };

    const createAsaasCustomer = await this.asaasService.createAsaasCustomer(
      storeAsaasData
    );

    const event = await this.prisma.event.create({
      data: {
        ...storeDataEvent,
        asaasId: createAsaasCustomer.result.id,
      },
    });

    return { message: "Event created successfully", event };
  }

  async getEventsById(authorId: any | Context) {
    console.log("id: ", authorId);

    const events = await this.prisma.event.findMany({
      where: { authorId },
      include: {
        author: true,
      },
    });

    return events;
  }

  async deleteEventsById(authorId: number) {
    const userEvents = await this.prisma.event.findMany({
      where: { authorId },
    });

    console.log("userEvents: ", userEvents);

    if (userEvents.length < 1) {
      return { message: "Nenhum evento encontrado!" };
    }

    const response = await this.prisma.event.deleteMany({
      where: { authorId },
    });

    return response;
  }

  async storeNew(eventData: IEventType) {
    const storeDataEvent = {
      name: eventData.eventName,
      date: eventData.eventDate,
      postalCode: eventData.postalCode,
      background: eventData.background,
      color: eventData.color,
      design: eventData.design,
      authorId: eventData.authorId,
      inviteLink: eventData.inviteLink || null,
      tag: eventData.tag || null,
    };

    const user = await this.prisma.user.findUnique({
      where: { id: eventData.authorId },
    });

    const event = await this.prisma.event.create({
      data: storeDataEvent,
    });

    console.log("GET USER: ", user.name);
    console.log("CREATE EVENT: ", event.id);

    const dataToHash = `${user.name}-${event.id}`;
    const hash = crypto.createHash("sha256").update(dataToHash).digest("hex");

    // Construa o link final com base no formato desejado
    const inviteLink = `meupresente.com/${user.id}/meu-site/${hash}`;

    console.log("Link personalizado: ", inviteLink);

    const updateEvent = await this.prisma.event.update({
      where: { id: event.id },
      data: { inviteLink },
    });

    return { message: "Deu certo!", updateEvent };
  }
}
