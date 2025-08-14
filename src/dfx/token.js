// src/dfx/token.js
import { Actor, HttpAgent } from "@dfinity/agent";
import { idlFactory as token_idl } from "./token.did.js";

export const TOKEN_CANISTER_ID = "avqkn-guaaa-aaaaa-qaaea-cai";

export function tokenActor(agent = new HttpAgent({ host: "http://127.0.0.1:4943" })) {
  // نوصي بتمرير نفس الـ agent الموجود في App.js إذا أمكن
  return Actor.createActor(token_idl, {
    agent,
    canisterId: TOKEN_CANISTER_ID,
  });
}

