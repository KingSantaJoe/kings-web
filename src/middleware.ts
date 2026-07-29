import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export default clerkMiddleware(async (auth, req) => {
  const url = req.nextUrl;
  const hostname = req.headers.get("host") || "";

  // 1. Identify if the request is for the main root domain
  const isRootDomain = 
    hostname === "localhost:3000" || 
    hostname.match(/^[0-9.]+(:[0-9]+)?$/) || // Allow all IP addresses (like 10.20.53.69:3000)
    hostname === "kings-web.com" || 
    hostname === "www.kings-web.com" ||
    hostname.endsWith(".vercel.app"); // Ignore Vercel preview domains

  // 2. If it's a subdomain (e.g., king-s-caf-.localhost:3000)
  if (!isRootDomain) {
    // Extract the subdomain part ("king-s-caf-")
    const subdomain = hostname.split('.')[0];
    
    // Rewrite the URL to the dynamic route: /src/app/[domain]/...
    return NextResponse.rewrite(new URL(`/${subdomain}${url.pathname}`, req.url));
  }

  // 3. Otherwise, let Next.js and Clerk handle it normally on the root domain
  return NextResponse.next();
});

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
