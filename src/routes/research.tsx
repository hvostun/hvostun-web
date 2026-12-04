import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { Arrow, CtaLink } from "@/components/landing/ui";
import { content, RESEARCH_FORM_URLS, SITE_NAME } from "@/lib/content";
import { buildTrackedFormUrl, trackMetrikaGoal } from "@/lib/metrika";

type AgeSelection = "from_6m" | "under_6m" | null;
type TenureKey = keyof typeof RESEARCH_FORM_URLS;

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: `${content.researchQuiz.metaTitle} — ${SITE_NAME}` },
      { name: "description", content: content.researchQuiz.metaDescription },
    ],
    links: [{ rel: "canonical", href: "https://hvostun.com/research" }],
  }),
  component: ResearchPage,
});

function ResearchPage() {
  const { researchQuiz, researchSituations, researchWhy } = content;
  const [selectedAge, setSelectedAge] = useState<AgeSelection>(null);

  const handleAgeSelect = (value: "from_6m" | "under_6m") => {
    setSelectedAge(value);
    if (value === "under_6m") {
      trackMetrikaGoal("research_under_6m_filtered", { step: "age" });
    }
  };

  const handleTenureClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    value: TenureKey,
  ) => {
    e.currentTarget.href = buildTrackedFormUrl(
      RESEARCH_FORM_URLS[value],
      "from_6m",
    );

    if (value === "under5") {
      trackMetrikaGoal("research_from_6m_under_5d", { tenure: value });
      trackMetrikaGoal("research_target_week1", { tenure: value });
    } else if (value === "from5to14") {
      trackMetrikaGoal("research_from_6m_5_to_14d", { tenure: value });
      trackMetrikaGoal("research_target_week1", { tenure: value });
    } else {
      trackMetrikaGoal("research_from_6m_over_14d", { tenure: value });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <Link
          to="/"
          className="-my-3 inline-block py-3 text-sm font-medium text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          ← На главную
        </Link>
        <section
          id="age"
          aria-labelledby="research-quiz-title"
          className="mt-8 flex flex-col gap-6 rounded-[20px] bg-primary p-7 text-primary-foreground sm:p-10 lg:p-14"
        >
          {selectedAge === null ? (
            <>
              <div className="text-sm font-medium text-blue/90">
                {researchQuiz.ageStep.stepLabel}
              </div>
              <h1 id="research-quiz-title" className="display-2 text-blue">
                {researchQuiz.ageStep.title}
              </h1>
              <p className="text-base leading-relaxed text-pretty text-cream sm:text-lg">
                {researchQuiz.ageStep.text}
              </p>
              <div className="flex flex-col gap-3">
                {researchQuiz.ageStep.options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleAgeSelect(option.value)}
                    className="answer w-full cursor-pointer text-left"
                  >
                    {option.label}
                    <Arrow />
                  </button>
                ))}
              </div>
            </>
          ) : selectedAge === "from_6m" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium text-blue">
                <button
                  type="button"
                  onClick={() => setSelectedAge(null)}
                  className="cursor-pointer underline-offset-4 hover:underline"
                >
                  {researchQuiz.backToAgeLabel}
                </button>
                <span className="text-blue/90">
                  {researchQuiz.tenureStepLabel}
                </span>
              </div>
              <h1 id="research-quiz-title" className="display-2 text-blue">
                {researchQuiz.title}
              </h1>
              <p className="text-base leading-relaxed text-pretty text-cream sm:text-lg">
                {researchQuiz.text}
              </p>
              <div className="flex flex-col gap-3">
                {researchQuiz.options.map((option) => (
                  <a
                    key={option.value}
                    href={RESEARCH_FORM_URLS[option.value]}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => handleTenureClick(e, option.value)}
                    className="answer"
                  >
                    {option.label}
                    <Arrow />
                  </a>
                ))}
              </div>
            </>
          ) : (
            <>
              <div className="text-sm font-medium text-blue">
                <button
                  type="button"
                  onClick={() => setSelectedAge(null)}
                  className="cursor-pointer underline-offset-4 hover:underline"
                >
                  {researchQuiz.backToAgeLabel}
                </button>
              </div>
              <h1 id="research-quiz-title" className="display-2 text-blue">
                {researchQuiz.under6mNotice.title}
              </h1>
              <p className="text-base leading-relaxed text-pretty text-cream sm:text-lg">
                {researchQuiz.under6mNotice.text}
              </p>
              <div>
                <CtaLink
                  href={researchQuiz.under6mNotice.ctaHref}
                  variant="lime"
                  arrow
                >
                  {researchQuiz.under6mNotice.cta}
                </CtaLink>
              </div>
            </>
          )}
        </section>

        <section
          aria-labelledby="research-situations-title"
          className="mt-16 sm:mt-20"
        >
          <h2
            id="research-situations-title"
            className="display-3 text-primary"
          >
            {researchSituations.title}
          </h2>
          <ul className="mt-6 border-b border-border">
            {researchSituations.items.map((item) => (
              <li
                key={item.lead}
                className="border-t border-border py-4 text-base leading-relaxed text-pretty sm:text-[17px]"
              >
                <p className="font-semibold text-foreground">{item.lead}</p>
                <p className="mt-1 text-muted-foreground">{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="research-why-title" className="mt-14 sm:mt-16">
          <h2 id="research-why-title" className="display-3 text-primary">
            {researchWhy.title}
          </h2>
          <ul className="mt-6 border-b border-border">
            {researchWhy.items.map((item) => (
              <li
                key={item}
                className="border-t border-border py-4 text-base leading-relaxed text-pretty text-muted-foreground sm:text-[17px]"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
