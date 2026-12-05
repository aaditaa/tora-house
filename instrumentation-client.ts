import { initBotId } from "botid/client/core";

/**
 * Vercel BotID. Before either form is posted, the browser answers a check that
 * scripts cannot, and the routes refuse a post that did not (checkBotId). Nothing
 * is shown to the visitor.
 */
initBotId({
  protect: [
    { path: "/api/waitlist", method: "POST" },
    { path: "/api/immersion-booking", method: "POST" },
  ],
});
