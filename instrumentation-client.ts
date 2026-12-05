import { initBotId } from "botid/client/core";

/**
 * Vercel BotID. Before any of the forms is posted, the browser answers a check that
 * scripts cannot, and the routes refuse a post that did not (checkBotId). Nothing
 * is shown to the visitor.
 */
initBotId({
  protect: [
    { path: "/api/waitlist", method: "POST" },
    { path: "/api/immersion-booking", method: "POST" },
    { path: "/api/trial", method: "POST" },
  ],
});
