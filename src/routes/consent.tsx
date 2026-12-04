import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { PRIVACY_POLICY_URL, SITE_NAME } from "@/lib/content";

const OPERATOR_EMAIL = "tereshchenkova.liu@phystech.edu";
const LINK =
  "font-medium text-primary underline underline-offset-4 hover:no-underline";

export const Route = createFileRoute("/consent")({
  head: () => ({
    meta: [
      { title: `Согласие на обработку персональных данных — ${SITE_NAME}` },
      {
        name: "description",
        content: "Условия согласия на обработку данных участников исследования.",
      },
    ],
    links: [{ rel: "canonical", href: "/consent" }],
  }),
  component: ConsentPage,
});

function ConsentPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
        <Link to="/" className={LINK}>
          ← На главную
        </Link>
        <h1 className="display-2 mt-6 text-primary">
          Согласие на обработку персональных данных
        </h1>
        <div className="mt-8 space-y-4 text-base leading-relaxed text-foreground sm:text-[17px]">
          <p>
            Заполняя и отправляя анкету исследования на платформе Яндекс Формы,
            участник свободно, своей волей и в своем интересе дает согласие
            Оператору (Терещенковой Лилии Юльевне) на автоматизированную
            обработку переданных в анкете сведений о питомце и его адаптации в
            исследовательских целях в соответствии с Федеральным законом от
            27.07.2006 № 152-ФЗ «О персональных данных».
          </p>
          <p>
            Перечень действий с данными: сбор, запись, систематизация,
            накопление, хранение, обезличивание и уничтожение по достижении
            целей исследования. Передача персональных данных третьим лицам не
            осуществляется.
          </p>
          <p>
            Согласие может быть отозвано в любой момент путем направления
            обращения на электронную почту{" "}
            <a href={`mailto:${OPERATOR_EMAIL}`} className={LINK}>
              {OPERATOR_EMAIL}
            </a>{" "}
            с пометкой «Отзыв согласия на обработку персональных данных».
            Подробные правила изложены в{" "}
            <Link to={PRIVACY_POLICY_URL} className={LINK}>
              Политике обработки персональных данных
            </Link>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
