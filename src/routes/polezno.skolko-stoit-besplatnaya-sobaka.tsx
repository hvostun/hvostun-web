import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SiteHeader } from "@/components/landing/site-header";
import { SiteFooter } from "@/components/landing/site-footer";
import { CtaLink } from "@/components/landing/ui";
import { ArticleReadingGoal } from "@/components/article/article-reading-goal";
import { content, PILOT_FORM_URL, SITE_NAME } from "@/lib/content";

const TITLE = "Сколько стоит бесплатная собака?";
// Заголовок для поиска, вкладки браузера и превью ссылки: в нем самый частый запрос по теме
const SEO_TITLE = "Сколько стоит содержание собаки в месяц: два личных бюджета";
const LEAD =
  "Сколько стоит содержание собаки в месяц? Для тех, кто планирует взять питомца и хочет заранее понять, к каким расходам готовиться.";
const URL = "https://hvostun.com/polezno/skolko-stoit-besplatnaya-sobaka";
const AUTHORS = "Лиля и Полина";
const SOURCE = "команда «Хвостуна»";
const READING_TIME = "4 минуты чтения";

export const Route = createFileRoute("/polezno/skolko-stoit-besplatnaya-sobaka")({
  head: () => ({
    meta: [
      { title: `${SEO_TITLE} — ${SITE_NAME}` },
      { name: "description", content: LEAD },
      { property: "og:title", content: SEO_TITLE },
      { property: "og:description", content: LEAD },
      { property: "og:type", content: "article" },
      { property: "og:url", content: URL },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: ArticlePage,
});

const SECTION = "mt-16 sm:mt-20";
const END_BLOCK =
  "grid gap-6 rounded-[20px] p-7 sm:p-10 lg:grid-cols-[1.2fr_1fr] lg:items-center lg:gap-16 lg:p-14";
const END_TITLE =
  "font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-bold uppercase leading-[1.1] text-balance text-primary";

const NBSP = "\u00a0";

/** Неразрывные пробелы в суммах: «22 400 руб.» не рвется на две строки */
function nb(text: string): string {
  return text
    .replace(/(\d) (?=\d{3}(?!\d))/g, `$1${NBSP}`)
    .replace(/(\d) (?=руб\.)/g, `$1${NBSP}`)
    .replace(/≈ /g, `≈${NBSP}`);
}

type BudgetRow = { name: string; month: string; twoYears?: string };

// В обеих таблицах сначала идут общие строки в одном порядке, затем те, что различаются
const POLINA_ROWS: readonly BudgetRow[] = [
  { name: "Корм", month: "10 000" },
  { name: "Лакомства и игрушки", month: "1 000" },
  { name: "Средства от клещей и глистов", month: "900" },
  { name: "Шлейка и поводок или рулетка", month: "≈ 667" },
  { name: "Прививка", month: "≈ 417" },
  { name: "Шампунь и пакеты для выгула", month: "400" },
  { name: "Передержка", month: "5 000" },
  { name: "Груминг", month: "3 000" },
  { name: "Чистка салона машины", month: "1 000" },
];

const LILYA_ROWS: readonly BudgetRow[] = [
  { name: "Корм", twoYears: "156 000", month: "6 500" },
  { name: "Лакомства и игрушки", twoYears: "7 200", month: "300" },
  { name: "Средства от клещей и глистов", twoYears: "21 600", month: "900" },
  { name: "Шлейка и поводок или рулетка", twoYears: "18 000", month: "750" },
  { name: "Прививка", twoYears: "5 000", month: "≈ 210" },
  { name: "Шампунь и пакеты для выгула", twoYears: "10 000", month: "≈ 420" },
  { name: "Клетка, лежанки, гамак", twoYears: "13 000", month: "≈ 540" },
  { name: "Одежда и обувь", twoYears: "9 000", month: "375" },
  { name: "Ветеринария (не покрытая страховкой)", twoYears: "35 000", month: "≈ 1 460" },
  { name: "Кинологи", twoYears: "40 000", month: "≈ 1 670" },
  { name: "Билеты маме на поезд", twoYears: "10 000", month: "≈ 420" },
];

const INTRO: readonly string[] = [
  "Мы — Лиля и Полина из команды «Хвостуна». За наших собак, Брушу и Мишу, мы не заплатили ни рубля. Брушу Лиля взяла из приюта «Лохматая душа», а Мишу Полина забрала с улицы. На этом бесплатная часть закончилась.",
  "Мы посчитали, сколько сейчас тратим на собак, и вспомнили, на что уходили деньги в первый год. Это не обзор цен, а два личных бюджета — с поездками, неожиданными расходами и покупками, которые собаки не оценили.",
];

const POLINA_NOW: readonly string[] = [
  "По моим подсчетам, на Мишу уходит около 22 400 руб. за месяц. Это не значит, что каждый месяц я трачу именно столько: корм я считаю помесячно, а расходы на передержку, прививку и амуницию складываю за год и делю на 12.",
];

const POLINA_AFTER_TABLE: readonly string[] = [
  "После корма больше всего уходит на передержку. За год Миша проводит там в общей сложности около двух месяцев. Мы возим ее за пределы Москвы: там, где мы ее оставляем, сутки стоят около 1 000 руб. Кстати, если вы из Рязани, могу порекомендовать отличное место.",
  "От машины в таблицу попала только чистка салона. Саму машину и поездки я не считала. А без нее наш быт с крупной собакой мне представить сложно: до передержки и ветеринара еще надо доехать.",
];

const POLINA_NOT_INCLUDED: readonly string[] = [
  "Из ветеринарных расходов в таблице есть только ежегодная прививка. Остальные визиты к врачу я не сводила в отдельную сумму.",
  "Залог за жилье в поездках тоже считаю отдельно: если его вернут, это не расход. Но в день заселения деньги все равно нужны.",
  "Из разовых покупок запомнился робот-пылесос за 50 000 руб. Еще я купила красивые миски примерно по 3 000 руб. за штуку: для дома, дачи и поездок, чтобы не возить их туда-сюда. Подозреваю, Миша согласилась бы и на некрасивые.",
  "Раньше по будням с Мишей гулял выгульщик. По 900 руб. за прогулку — 18 000 руб. за 20 рабочих дней. Потом я встретила классного парня, и теперь с Мишей гуляет он. Классный он не только поэтому.",
  "Выгульщика в бюджете больше нет, но приложение я бы оставила под рукой. Когда живешь одна и заболеваешь, можно отменить почти все. Кроме Мишиной прогулки. Мы использовали «Собаку-гуляку».",
];

const POLINA_FIRST_YEAR: readonly string[] = [
  "В первый год мы часто ходили к ветеринару: Миша много болела, и на визиты уходило около 5 000 руб. в месяц. Тогда я и узнала, как звучит собачий кашель.",
  "Пару раз сходили к кинологу за 1 000 руб. за занятие. С выбором не повезло, дальше разбирались сами.",
  "Еще в первый год я покупала пеленки для Миши. А себе — новую обувь, косметику и мебель. Прежние Миша съела.",
  "Покупала я Мише и лежанки — примерно по 1 500 руб. за штуку. Миша выбрала диван. Он у нас уже был.",
];

const LILYA_NOW: readonly string[] = [
  "Сейчас на Брушу у меня уходит около 13 500 руб. в среднем за месяц. У нас с молодым человеком хорошая скидка на корм и бесплатная страховка от его работы.",
];

const LILYA_NOT_INCLUDED: readonly string[] = [
  "Не вошли веб-камера, салфетки для глаз, ушей, шерсти и расходы на мирамистин. Жаль, мирамистин не продается по ежемесячной подписке.",
];

const LILYA_FIRST_YEAR: readonly string[] = [
  "Я взяла Брушу из приюта «Лохматая душа» в ноябре 2024 года. Сначала мы купили базовые дешевые поводок и миски. И в течение первого года обрастали лежанками, клеткой, веб-камерой. Мы старались что-то покупать на «Авито»: там часто продают хорошую амуницию, которая не подошла.",
  "Нам повезло, что мы быстро открыли для себя втулки, особенно прочные упаковочные тубы. Дома ничего не было сгрызено, так как у Бру всегда в доступе было что пожевать.",
];

const BUDGET_INTRO: readonly string[] = [
  "Из таблицы можно взять не суммы, а строки. Для начала выпишите, что нужно купить к приезду собаки и за что придется платить регулярно. Потом подумайте о том, что не случается по расписанию.",
];

const BUDGET_QUESTIONS: readonly string[] = [
  "Кто погуляет с собакой, если вы заболеете?",
  "С кем она останется, если вы уедете?",
  "На чем повезете ее к ветеринару?",
];

const BUDGET_OUTRO: readonly string[] = [
  "А еще может захотеться помочь приюту. Когда забираешь одну собаку, хочется забрать и всех остальных. Помощь приюту мы в таблицу не включали: это не расходы на свою собаку. Но началось все с нее.",
  "А с покупкой лежанки можно не спешить. Возможно, она у вас уже есть и называется диваном.",
];

/** Заголовок раздела: Oswald капсом синим, как заголовки на главной */
function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="display-3 scroll-mt-28 text-primary">
      {children}
    </h2>
  );
}

/** Подзаголовок внутри раздела; first — сразу под заголовком раздела */
function H3({ first = false, children }: { first?: boolean; children: ReactNode }) {
  return (
    <h3
      className={`${first ? "mt-7" : "mt-10"} text-lg font-semibold leading-snug tracking-[-0.01em] text-foreground sm:text-xl`}
    >
      {children}
    </h3>
  );
}

function Paragraphs({ items }: { items: readonly string[] }) {
  return (
    <>
      {items.map((text, i) => (
        <p key={i} className="mt-4">
          {nb(text)}
        </p>
      ))}
    </>
  );
}

/**
 * Фото в конце раздела: фотокарточка с подписью на белом поле, как на главной.
 * Стоит отдельным блоком по центру и не разрывает текст.
 * Файлы лежат в public/images в двух размерах — браузер выбирает подходящий под экран.
 */
function Photo({ name, alt, caption }: { name: string; alt: string; caption: string }) {
  return (
    <figure className="photo-print mx-auto mt-10 max-w-[520px] rotate-[1.5deg] sm:mt-12">
      <img
        src={`/images/${name}-960.webp`}
        srcSet={`/images/${name}-640.webp 640w, /images/${name}-960.webp 960w`}
        sizes="(min-width: 560px) 500px, calc(100vw - 3.25rem)"
        alt={alt}
        width={960}
        height={720}
        loading="lazy"
        decoding="async"
        className="block aspect-[4/3] h-auto w-full object-cover"
      />
      <figcaption className="photo-print-caption">{caption}</figcaption>
    </figure>
  );
}

/**
 * Таблица бюджета: строки с тонкими линиями, как список в первой статье.
 * «руб.» стоит только в заголовке колонки. Заголовки не переносятся:
 * на узких экранах «В среднем за месяц» сокращается до «В месяц».
 */
function BudgetTable({
  rows,
  total,
  twoYears = false,
}: {
  rows: readonly BudgetRow[];
  total: string;
  twoYears?: boolean;
}) {
  const numCol = "whitespace-nowrap text-right tabular-nums";
  return (
    <table className="mt-6 w-full border-collapse border-b border-border">
      <thead>
        <tr className="align-bottom text-[11.5px] leading-[1.3] text-muted-foreground min-[380px]:text-[13px] sm:text-sm">
          <th scope="col" className="pb-2.5 text-left font-medium">
            На что
          </th>
          {twoYears ? (
            <th
              scope="col"
              className={`${numCol} w-[5.75rem] pb-2.5 font-medium min-[380px]:w-[6.75rem] sm:w-[8.5rem]`}
            >
              За 2 года, руб.
            </th>
          ) : null}
          <th scope="col" className={`${numCol} w-[5.5rem] pb-2.5 font-medium min-[380px]:w-[6.75rem] sm:w-52`}>
            <span className="sm:hidden">В месяц, руб.</span>
            <span className="hidden sm:inline">В среднем за месяц, руб.</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.name} className="border-t border-border align-baseline">
            <th
              scope="row"
              className="py-3.5 pr-2 text-left font-normal text-muted-foreground hyphens-auto [overflow-wrap:anywhere]"
            >
              {row.name}
            </th>
            {twoYears ? (
              <td className={`${numCol} py-3.5 text-muted-foreground`}>{nb(row.twoYears ?? "")}</td>
            ) : null}
            <td className={`${numCol} py-3.5 font-semibold text-foreground`}>{nb(row.month)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="border-t border-border align-baseline">
          <th scope="row" className="py-[18px] text-left font-bold text-foreground">
            Итого
          </th>
          <td
            colSpan={twoYears ? 2 : 1}
            className="whitespace-nowrap py-[18px] text-right font-display text-xl font-bold leading-none text-primary min-[380px]:text-2xl"
          >
            {nb(total)}
          </td>
        </tr>
      </tfoot>
    </table>
  );
}

function ArticlePage() {
  const { pilot, articleResearch } = content;

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="overflow-x-clip">
        {/* Шапка статьи на синем, как первый экран главной; фото в шапке нет, поэтому она короче, чем в первой статье */}
        <header className="bg-primary text-primary-foreground">
          <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-[4.5rem] sm:pt-14 lg:pb-[5.5rem] lg:pt-20">
            <div className="mx-auto max-w-[720px]">
              <Link
                to="/"
                className="-my-3 inline-block py-3 text-[15px] font-medium text-blue transition-colors hover:text-cream"
              >
                ← На главную
              </Link>
              <h1 className="display-2 mt-8 text-blue sm:mt-10">{TITLE}</h1>
              <p className="mt-6 max-w-[640px] text-lg leading-relaxed text-pretty text-cream sm:text-xl">
                {LEAD}
              </p>
              <p className="mt-8 flex flex-wrap gap-x-3 gap-y-1 text-[15px] text-cream/75">
                <span>
                  Авторы: <span className="font-semibold text-lime">{AUTHORS}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span>{SOURCE}</span>
                <span aria-hidden="true">·</span>
                <span>{READING_TIME}</span>
              </p>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto mt-10 max-w-[720px] sm:mt-14">
            <article className="min-w-0 text-base leading-[1.7] text-foreground sm:text-[1.0625rem] lg:text-lg">
              <section className="[&>p:first-child]:mt-0">
                <Paragraphs items={INTRO} />
              </section>

              <section className={SECTION} aria-labelledby="polina">
                <H2 id="polina">Полина и Миша: семь лет вместе</H2>
                <H3 first>Сколько уходит сейчас</H3>
                <Paragraphs items={POLINA_NOW} />
                <BudgetTable rows={POLINA_ROWS} total="≈ 22 400" />
                <div className="pt-2">
                  <Paragraphs items={POLINA_AFTER_TABLE} />
                </div>
                <H3>Что не вошло в сумму</H3>
                <Paragraphs items={POLINA_NOT_INCLUDED} />
                <H3>Когда Миша только появилась</H3>
                <Paragraphs items={POLINA_FIRST_YEAR} />
                <Photo name="article-budget-misha" alt="Миша спит на диване с игрушкой" caption="Миша и диван" />
              </section>

              <section className={SECTION} aria-labelledby="lilya">
                <H2 id="lilya">Лиля и Бруша: два года вместе</H2>
                <H3 first>Сколько уходит сейчас</H3>
                <Paragraphs items={LILYA_NOW} />
                <BudgetTable rows={LILYA_ROWS} total="≈ 13 500" twoYears />
                <H3>Что не вошло в сумму</H3>
                <Paragraphs items={LILYA_NOT_INCLUDED} />
                <H3>Первый год</H3>
                <Paragraphs items={LILYA_FIRST_YEAR} />
                <Photo
                  name="article-budget-brusha"
                  alt="Бруша спит на лежанке, вытянув лапы"
                  caption="Бруша и одна из лежанок"
                />
              </section>

              <section className={SECTION} aria-labelledby="byudzhet">
                <H2 id="byudzhet">Если вы считаете свой бюджет</H2>
                <div className="pt-1">
                  <Paragraphs items={BUDGET_INTRO} />
                </div>
                <ul className="mt-4 flex flex-col gap-3">
                  {BUDGET_QUESTIONS.map((question) => (
                    <li
                      key={question}
                      className="relative pl-6 before:absolute before:left-0 before:top-[0.85em] before:h-[1.5px] before:w-3 before:bg-primary sm:pl-0 sm:before:-left-6"
                    >
                      {question}
                    </li>
                  ))}
                </ul>
                <Paragraphs items={BUDGET_OUTRO} />
              </section>
              <ArticleReadingGoal slug="skolko-stoit-besplatnaya-sobaka" />
            </article>
          </div>

          {/* Два финальных блока, как в первой статье: заголовок слева, текст и кнопка справа */}
          <div className="mx-auto mb-16 mt-20 flex max-w-[960px] flex-col gap-5 sm:mb-24 sm:mt-28">
            <section aria-labelledby="article-research-title" className={`${END_BLOCK} bg-tint-blue`}>
              <h2 id="article-research-title" className={END_TITLE}>
                {articleResearch.title}
              </h2>
              <div className="flex flex-col gap-6">
                <p className="text-base leading-relaxed text-pretty text-foreground sm:text-[17px]">{articleResearch.text}</p>
                <div>
                  <CtaLink href="/research" variant="cta" arrow analytics={{ goal: "research_click", placement: "article_end" }}>
                    {articleResearch.cta}
                  </CtaLink>
                </div>
              </div>
            </section>

            <section aria-labelledby="article-pilot-title" className={`${END_BLOCK} bg-lime`}>
              <h2 id="article-pilot-title" className={END_TITLE}>
                {pilot.titleBefore} {pilot.titleAccent}
              </h2>
              <div className="flex flex-col gap-6">
                <p className="text-base leading-relaxed text-pretty text-foreground sm:text-[17px]">{pilot.text}</p>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
                  <CtaLink href={PILOT_FORM_URL} variant="cta" arrow analytics={{ goal: "pilot_click", placement: "article_end" }}>
                    {pilot.cta}
                  </CtaLink>
                  <span className="whitespace-nowrap text-center text-[15px] font-medium text-navy sm:text-left">
                    {pilot.note}
                  </span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
