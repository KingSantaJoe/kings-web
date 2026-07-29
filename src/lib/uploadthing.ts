/**
 * Typed UploadThing component helpers.
 *
 * `generateUploadDropzone` (and its siblings) are bound to our specific
 * FileRouter type so TypeScript enforces valid endpoint names and the
 * correct callback shapes throughout the app.
 *
 * Import from here, not directly from "@uploadthing/react", to keep
 * all UploadThing UI components consistently typed.
 */
import { generateUploadDropzone } from "@uploadthing/react";
import type { OurFileRouter } from "@/app/api/uploadthing/core";

export const UploadDropzone = generateUploadDropzone<OurFileRouter>();
