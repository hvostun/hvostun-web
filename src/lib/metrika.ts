export type Goal =
  | "research_click"
  | "pilot_click"
  | "article_read"
  | "research_target_week1"
  | "research_from_6m_under_5d"
  | "research_from_6m_5_to_14d"
  | "research_from_6m_over_14d"
  | "research_under_6m_filtered";

type GoalParams = Record<string, string>;
type MetrikaCommand =
  | [
      number,
      "init",
      { defer: boolean; accurateTrackBounce: boolean; webvisor: boolean },
    ]
  | [number, "hit", string, { referer: string; title: string }]
  | [number, "reachGoal", Goal, GoalParams];

type MetrikaFunction = ((...args: MetrikaCommand) => void) & {
  a?: MetrikaCommand[];
  l?: number;
};

const counterId = 114251928;
const enabled = import.meta.env["VITE_YANDEX_METRIKA_ENABLED"] !== "false";
let initialized = false;
let lastPage: string | undefined;

export function canTrackMetrika() {
  return (
    enabled &&
    typeof window !== "undefined" &&
    (window.location.hostname === "hvostun.com" ||
      window.location.hostname === "www.hvostun.com")
  );
}

function getMetrika() {
  if (!canTrackMetrika()) return;
  const host = window as Window & { ym?: MetrikaFunction };
  if (!host.ym) {
    const queue: MetrikaFunction = (...args) => {
      (queue.a ??= []).push(args);
    };
    queue.l = Date.now();
    host.ym = queue;
  }
  if (!initialized) {
    initialized = true;
    host.ym(counterId, "init", {
      defer: true,
      accurateTrackBounce: true,
      webvisor: false,
    });
    const script = document.createElement("script");
    script.async = true;
    script.src = `https://mc.yandex.ru/metrika/tag.js?id=${counterId}`;
    document.head.appendChild(script);
  }
  return host.ym;
}

export function trackMetrikaPage(href: string) {
  const ym = getMetrika();
  if (!ym) return;
  const url = new URL(href, window.location.origin);
  url.hash = "";
  if (url.href === lastPage) return;
  ym(counterId, "hit", url.href, {
    referer: lastPage ?? document.referrer,
    title: document.title,
  });
  lastPage = url.href;
}

export function trackMetrikaGoal(goal: Goal, params: GoalParams) {
  getMetrika()?.(counterId, "reachGoal", goal, params);
}

export function buildTrackedFormUrl(baseUrl: string, dogAge: string): string {
  if (typeof window === "undefined") return baseUrl;
  try {
    const target = new URL(baseUrl);
    const currentParams = new URLSearchParams(window.location.search);
    const utmKeys = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
    ] as const;

    for (const key of utmKeys) {
      const val = currentParams.get(key);
      if (val) target.searchParams.set(key, val);
    }

    target.searchParams.set("dog_age", dogAge);

    const match = document.cookie.match(/(?:^|;\s*)_ym_uid=([^;]+)/);
    const ymUid = match?.[1];
    if (ymUid) {
      target.searchParams.set("_ym_uid", decodeURIComponent(ymUid));
    }

    return target.toString();
  } catch {
    return baseUrl;
  }
}
