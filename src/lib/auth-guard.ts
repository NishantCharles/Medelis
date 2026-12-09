import { DEMO_SESSION } from "@/demo/tables";

/*
 * The production panel checks a signed-in admin session on a private server.
 * This public demo has no server and no accounts: everyone sees the panel as
 * the same sample operator.
 */
export async function getCurrentSession() {
  return DEMO_SESSION;
}

export async function requireAdmin() {
  return DEMO_SESSION;
}
