import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/student", "/tpo", "/mentor", "/api", "/select-role"],
    },
    sitemap: "https://student-placement-prediction-ten.vercel.app/sitemap.xml",
  };
}
