import { Actor, HttpAgent } from "@dfinity/agent";
import { idlFactory as governance_idl } from "./governancecanister.did.js";

// معرّف الـ Governance Canister
export const GOVERNANCE_CANISTER_ID = "b77ix-eeaaa-aaaaa-qaada-cai";

export function governanceActor() {
  const agent = new HttpAgent();
  return Actor.createActor(governance_idl, {
    agent,
    canisterId: GOVERNANCE_CANISTER_ID,
  });
}

