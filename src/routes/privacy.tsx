import { createFileRoute } from "@tanstack/react-router";
import { SITE_NAME } from "@/lib/content";
import { PolicyDocument } from "@/routes/ppd";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: `Политика обработки персональных данных — ${SITE_NAME}` },
      {
        name: "description",
        content: "Политика в отношении обработки персональных данных проекта.",
      },
    ],
    links: [{ rel: "canonical", href: "/ppd" }],
  }),
  component: PolicyDocument,
});
