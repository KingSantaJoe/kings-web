import { createRouteHandler } from "uploadthing/next";
import { ourFileRouter } from "./core";

// Export Next.js App Router GET and POST handlers for the UploadThing API.
// UploadThing's client components talk to these endpoints automatically.
export const { GET, POST } = createRouteHandler({
  router: ourFileRouter,
});
