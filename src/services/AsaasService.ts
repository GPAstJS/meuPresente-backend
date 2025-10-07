import { PrismaClient } from "@prisma/client";
import { Injectable } from "@tsed/di";
import { InternalServerError } from "@tsed/exceptions";
import { IAsaasAccountResponse } from "../types/asaasTypes";

@Injectable()
export class AsaasService {
  async createAsaasCustomer(eventData: { name: string; cpfCnpj: string }) {
    const url: String | any = process.env.ASAAS_URL;
    const accessToken = process.env.ASAAS_ACCESS_TOKEN;

    if (!accessToken) {
      throw new Error("Access token is missing!");
    }

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: {
          accept: "application/json",
          "Content-Type": "application/json",
          access_token: accessToken,
        },
        body: JSON.stringify(eventData),
      });

      if (!response.ok) {
        throw new InternalServerError(response.statusText);
      }

      const result: IAsaasAccountResponse | any = await response.json();
      return { message: "Success creating Asaas customer!", result };
    } catch (error) {
      throw new InternalServerError(error);
    }
  }

  async deleteAsaasCustomer(id: string) {
    try {
      const url:String | any = "https://api-sandbox.asaas.com/v3/customers/";
      const accessToken:String | any = process.env.ASAAS_ACCESS_TOKEN;
  
      const response = await fetch(`${url}${id}`, {
        method: "DELETE",
        headers: {
          accept: "application/json",
          access_token: accessToken,
        },
      });
  
      return response;
    } catch (error) {
      
      throw new InternalServerError(error);
    }
  }
  
}
