import { Context } from "@tsed/platform-params";

export interface IUserType {
  name: string;
  email: string;
  password: string;
  asaasId?: string;
  cpfCnpj: string;
  cell?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  img?: string;
}

export interface IEventType {
  eventName: string;
  eventDate: string;
  postalCode: string;
  tag?: string;
  inviteLink?: string;
  authorId: Context | number;
  color: string;
  design: string;
  background: string;
}

