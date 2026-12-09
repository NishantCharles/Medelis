/*
 * The demo has no server, so every save, delete and status change ends here:
 * a short notice that nothing was stored. DemoToast listens for the event.
 */
export const DEMO_EVENT = "medelis-demo-notice";

export function demoNotice(message = "Demo only: this change isn't saved anywhere.") {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(DEMO_EVENT, { detail: message }));
}
