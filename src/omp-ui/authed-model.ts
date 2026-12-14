import type { Api, Model } from "@oh-my-pi/pi-ai";
import type { RequestAuth } from "./request-auth.ts";

export interface AuthedModel {
  model: Model<Api>;
  auth: RequestAuth;
}
