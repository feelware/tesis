import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Orígenes de túneles públicos admitidos en desarrollo: la validación con voz
  // cantada (npm run mic:validation) accede a la aplicación a través de un túnel
  // para reproducir las condiciones de un usuario remoto.
  allowedDevOrigins: [
    "*.trycloudflare.com",
    "*.loca.lt",
    "*.ngrok-free.app",
    "*.ngrok.app",
    "*.serveo.net",
  ],
};

export default withPayload(nextConfig);
