import { createUploadthing, type FileRouter } from "uploadthing/next";
import { auth } from "@clerk/nextjs/server";

const f = createUploadthing();


export const ourFileRouter = {
  /**
   * "productImage" — used by the new-product form.
   * Accepts images only, max 4 MB.
   * The middleware validates the Clerk session so unauthenticated
   * requests are rejected before any file is accepted.
   */
  productImage: f({ image: { maxFileSize: "4MB", maxFileCount: 1 } })
    .middleware(async () => {
      const { userId } = await auth();
      if (!userId) throw new Error("Unauthorized");
      // Metadata forwarded to onUploadComplete
      return { userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      // Runs on the server after UploadThing finishes storing the file.
      // Return value is sent back to the client's onClientUploadComplete callback.
      console.log(`[UploadThing] productImage uploaded by ${metadata.userId}: ${file.url}`);
      return { uploadedBy: metadata.userId, url: file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
