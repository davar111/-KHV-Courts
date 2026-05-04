"use client";

import Lenis from "lenis";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type CourtType = "outdoor" | "indoor" | "mixed";
type FilterType = "all" | CourtType | "featured";

type Court = {
  id: string;
  title: string;
  address: string;
  district: string;
  type: CourtType;
  featured: boolean;
  description: string;
  lat: number | null;
  lng: number | null;
  precision: "needs-manual-verification" | "district-only" | "exact-address";
  mapQuery: string;
};

const heroVideo = {
  src: "",
  poster: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=2200&q=82",
};

const indexVisuals: Record<FilterType, { title: string; kicker: string; image: string }> = {
  all: {
    title: "Все корты",
    kicker: "городской индекс",
    image: "/images/khv-court-dvhab.jpg",
  },
  outdoor: {
    title: "Улица",
    kicker: "парки и районы",
    image: "https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=1200&q=82",
  },
  indoor: {
    title: "Залы",
    kicker: "залы и центры",
    image: "https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=82",
  },
  mixed: {
    title: "Микс",
    kicker: "универсальные зоны",
    image: "/images/khv-court-dvhab.jpg",
  },
  featured: {
    title: "Старт",
    kicker: "точки для старта",
    image: "https://images.unsplash.com/photo-1515523110800-9415d13b84a8?auto=format&fit=crop&w=1200&q=82",
  },
};

const courts: Court[] = [
  {
    id: "gagarin-streetball-center",
    title: "Центр уличного баскетбола",
    address: "Парк им. Ю. А. Гагарина, Хабаровск",
    district: "район парка Гагарина",
    type: "outdoor",
    featured: true,
    description: "Крупная уличная баскетбольная зона для игры, тренировок и стритбола.",
    lat: null,
    lng: null,
    precision: "needs-manual-verification",
    mapQuery: "Центр уличного баскетбола, парк Гагарина, Хабаровск",
  },
  {
    id: "amursky-boulevard",
    title: "Площадка на Амурском бульваре",
    address: "Амурский бульвар, Хабаровск",
    district: "центральная часть города",
    type: "outdoor",
    featured: true,
    description: "Уличная площадка в центральной части города, удобная для вечерней игры.",
    lat: null,
    lng: null,
    precision: "needs-manual-verification",
    mapQuery: "Баскетбольная площадка, Амурский бульвар, Хабаровск",
  },
  {
    id: "lenin-stadium-park",
    title: "Площадка у стадиона имени Ленина",
    address: "Парковая зона стадиона имени Ленина, Хабаровск",
    district: "район стадиона им. Ленина",
    type: "outdoor",
    featured: true,
    description: "Уличная площадка в спортивной парковой зоне рядом со стадионом.",
    lat: null,
    lng: null,
    precision: "needs-manual-verification",
    mapQuery: "Баскетбольная площадка, парковая зона стадиона имени Ленина, Хабаровск",
  },
  {
    id: "aviagorodok",
    title: "Площадка в Авиагородке",
    address: "квартал Авиагородок, Хабаровск",
    district: "Авиагородок",
    type: "outdoor",
    featured: false,
    description: "Районная уличная площадка для свободной игры и тренировок.",
    lat: null,
    lng: null,
    precision: "needs-manual-verification",
    mapQuery: "Баскетбольная площадка, квартал Авиагородок, Хабаровск",
  },
  {
    id: "oblachny-lane",
    title: "Площадка на Облачном переулке",
    address: "Облачный переулок, Хабаровск",
    district: "район Облачного переулка",
    type: "outdoor",
    featured: false,
    description: "Уличная баскетбольная площадка рядом с жилыми кварталами.",
    lat: null,
    lng: null,
    precision: "needs-manual-verification",
    mapQuery: "Баскетбольная площадка, Облачный переулок, Хабаровск",
  },
  {
    id: "stroitel-microdistrict",
    title: "Площадки в микрорайоне Строитель",
    address: "микрорайон Строитель, Хабаровск",
    district: "микрорайон Строитель",
    type: "outdoor",
    featured: false,
    description: "Группа спортивных площадок для баскетбола в жилом микрорайоне.",
    lat: null,
    lng: null,
    precision: "needs-manual-verification",
    mapQuery: "Площадки для баскетбола, микрорайон Строитель, Хабаровск",
  },
  {
    id: "railway-football-basketball-field",
    title: "Футбольно-баскетбольное поле",
    address: "Железнодорожный район, Хабаровск",
    district: "Железнодорожный район",
    type: "mixed",
    featured: false,
    description: "Мультиспортивная площадка для баскетбола и других игровых форматов.",
    lat: null,
    lng: null,
    precision: "district-only",
    mapQuery: "Футбольно-баскетбольное поле, Железнодорожный район, Хабаровск",
  },
  {
    id: "city-basketball-center",
    title: "Городской центр баскетбола",
    address: "ул. Королёва, 4Б, 1-й микрорайон, Хабаровск",
    district: "1-й микрорайон",
    type: "indoor",
    featured: true,
    description: "Крытый спортивный комплекс для тренировок, командных занятий и городских игр.",
    lat: null,
    lng: null,
    precision: "exact-address",
    mapQuery: "Городской центр баскетбола, ул. Королёва 4Б, Хабаровск",
  },
];

const typeLabels: Record<CourtType, string> = {
  outdoor: "Уличная",
  indoor: "Крытая",
  mixed: "Мультиспорт",
};

const filters: Array<{ value: FilterType; label: string }> = [
  { value: "all", label: "Все" },
  { value: "outdoor", label: "Уличные" },
  { value: "indoor", label: "Крытые" },
  { value: "featured", label: "Избранные" },
];

const projectCards = [
  ["Найти", "Быстро посмотри ближайшие площадки в одном списке."],
  ["Выбрать", "Фильтруй по типу, району и формату игры."],
  ["Доехать", "Открывай маршрут в картах через готовый запрос."],
  ["Играть", "Собирай команду и открывай новые точки города."],
];

const formatCards = [
  ["Уличные", "Площадки в парках, районах и спортивных зонах. Подходят для стритбола, свободной игры и летних тренировок."],
  ["Крытые", "Спортивные центры для тренировок, командных игр и занятий в любое время года."],
  ["Мультиспорт", "Площадки, где баскетбол совмещён с футболом или другими игровыми зонами."],
];

const steps = [
  ["Выбери район", "Найди площадку ближе к дому, работе, университету или месту встречи команды."],
  ["Проверь формат", "Уличная площадка, зал или мультиспортивная зона подходят под разные сценарии игры."],
  ["Открой маршрут", "Нажми «Построить маршрут» и перейди в карты с уже готовым запросом."],
  ["Собери игру", "Отправь площадку друзьям и выходи играть без долгих поисков."],
];

const easeOut = [0.16, 1, 0.3, 1] as const;

const reveal: Variants = {
  hidden: { opacity: 0, y: 34, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.75, ease: easeOut },
  },
};

export function LandingPage() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const heroScale = useTransform(scrollYProgress, [0, 0.18], [1, shouldReduceMotion ? 1 : 1.12]);
  const heroY = useTransform(scrollYProgress, [0, 0.18], ["0%", shouldReduceMotion ? "0%" : "16%"]);

  useEffect(() => {
    if (shouldReduceMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };

    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [shouldReduceMotion]);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[var(--black)] text-[var(--white)]">
      <BasketballCursor />
      <NoiseLayer />
      <HeroSection heroScale={heroScale} heroY={heroY} />
      <CourtsMapSection />
      <WhySection />
      <FormatsSection />
      <FeaturedSection />
      <HowToChooseSection />
      <AddCourtSection />
      <CTASection />
      <AuthorQuoteSection />
    </main>
  );
}

function HeroSection({
  heroScale,
  heroY,
}: {
  heroScale: ReturnType<typeof useTransform<number, number>>;
  heroY: ReturnType<typeof useTransform<number, string>>;
}) {
  return (
    <section className="relative isolate flex min-h-[100vh] items-end overflow-hidden px-5 py-6 sm:px-8 lg:px-12">
      <motion.video
        className="absolute inset-0 -z-30 h-full w-full scale-x-[-1] object-cover"
        style={{ scale: heroScale, y: heroY }}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster={heroVideo.poster}
      >
        {heroVideo.src ? <source src={heroVideo.src} type="video/mp4" /> : null}
      </motion.video>
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,rgba(2,6,23,.92),rgba(7,22,46,.78)_44%,rgba(2,6,23,.72))]" />
      <header className="absolute left-5 right-5 top-5 z-20 flex items-center justify-between border-b border-white/12 pb-4 text-[11px] uppercase tracking-[.24em] text-white/70 sm:left-8 sm:right-8 lg:left-12 lg:right-12">
        <span>KHV Courts</span>
        <a className="interactive-link hidden text-right transition-colors hover:text-[var(--court-light)] sm:block" href="#map">
          Открыть карту
        </a>
      </header>
      <div className="relative z-10 w-full pb-9 lg:pb-14">
        <motion.div initial="hidden" animate="visible" variants={reveal} className="max-w-[820px]">
          <p className="mb-7 max-w-max border border-white/14 px-3 py-2 text-[11px] uppercase tracking-[.24em] text-[var(--court-light)]">
            Баскетбольные площадки / Хабаровск
          </p>
          <h1 className="max-w-[13ch] text-[clamp(2.55rem,5.2vw,5.8rem)] font-black uppercase leading-[.96] tracking-normal">
            Найди площадку для игры
          </h1>
          <div className="mt-10 grid max-w-[860px] gap-8 border-t border-white/16 pt-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <p className="max-w-[560px] text-base leading-8 text-[var(--gray)]">
              Карта баскетбольных точек Хабаровска: уличные корты, крытые залы и места, где можно быстро собрать игру.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row md:justify-self-end">
              <a href="#map" className="interactive-link button-court w-max">
                Открыть карту
              </a>
              <a href="#courts" className="interactive-link button-ghost w-max">
                Посмотреть площадки
              </a>
            </div>
          </div>
        </motion.div>
      </div>
      <div className="absolute bottom-5 right-5 hidden h-24 w-px overflow-hidden bg-white/18 sm:block">
        <span className="block h-10 w-px animate-scrollline bg-[var(--court)]" />
      </div>
    </section>
  );
}

function CourtsMapSection() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterType>("all");
  const [activeId, setActiveId] = useState(courts[0].id);
  const activeCourt = courts.find((court) => court.id === activeId) ?? courts[0];
  const visual = indexVisuals[filter];

  const filteredCourts = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return courts.filter((court) => {
      const matchesFilter = filter === "all" || (filter === "featured" ? court.featured : court.type === filter);
      const searchable = `${court.title} ${court.address} ${court.district}`.toLowerCase();
      return matchesFilter && (!normalized || searchable.includes(normalized));
    });
  }, [filter, query]);

  useEffect(() => {
    if (filteredCourts.length && !filteredCourts.some((court) => court.id === activeId)) {
      setActiveId(filteredCourts[0].id);
    }
  }, [activeId, filteredCourts]);

  return (
    <Section id="map" className="bg-[#f5f2eb] py-16 text-[var(--black)] sm:py-20">
      <div className="mx-auto max-w-[1600px] px-5 sm:px-8 lg:px-12">
        <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }} className="mb-6 grid gap-5 border-b border-black/12 pb-6 lg:grid-cols-[.34fr_.66fr] lg:items-end">
          <div className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-[.18em] text-black/45">
            <span>Обзор</span>
            <span className="text-black">/</span>
            <span className="text-black">Индекс</span>
          </div>
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_320px] md:items-end">
            <div>
              <p className="mb-3 text-[11px] uppercase tracking-[.24em] text-[var(--court)]">Карта площадок</p>
              <h2 className="max-w-[900px] text-[clamp(2rem,4.2vw,4.2rem)] font-black uppercase leading-[.98] tracking-normal">
                Площадки Хабаровска
              </h2>
            </div>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="h-11 w-full border-b border-black/25 bg-transparent px-0 text-sm text-black outline-none transition-colors placeholder:text-black/35 focus:border-[var(--court)]"
              placeholder="Найти район или адрес"
            />
          </div>
        </motion.div>

        <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.18 }} className="grid gap-8 lg:grid-cols-[.34fr_.66fr]">
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div className="index-visual">
              <AnimatePresence mode="wait">
                <motion.img
                  key={visual.image}
                  src={visual.image}
                  alt=""
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.45, ease: easeOut }}
                />
              </AnimatePresence>
              <div className="index-visual-overlay" />
              <div className="index-visual-content">
                <p>{visual.kicker}</p>
                <h3>{visual.title}</h3>
                <span>{filteredCourts.length} точек</span>
              </div>
            </div>
          </aside>

          <div id="courts">
            <div className="mb-5 grid gap-4 border-b border-black/12 pb-5 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="flex flex-wrap gap-x-5 gap-y-3 text-[12px] uppercase tracking-[.14em]">
                {filters.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setFilter(item.value)}
                    className={`interactive-link index-tab ${filter === item.value ? "is-active" : ""}`}
                  >
                    {filter === item.value ? "[•] " : ""}
                    {item.label}
                  </button>
                ))}
              </div>
              <a className="interactive-link index-contact" href={mapsUrl(activeCourt.mapQuery)} target="_blank" rel="noreferrer">
                Построить маршрут
              </a>
            </div>

            <div className="index-table">
              <div className="index-head">
                <span>Название</span>
                <span>Район</span>
                <span>Тип</span>
                <span>Маршрут</span>
              </div>
              <AnimatePresence mode="popLayout">
                {filteredCourts.length ? (
                  filteredCourts.map((court) => (
                    <CourtIndexRow key={court.id} court={court} active={court.id === activeId} onSelect={() => setActiveId(court.id)} />
                  ))
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.28, ease: easeOut }}
                    className="border-b border-black/12 py-12"
                  >
                    <h3 className="text-2xl font-black uppercase">Ничего не найдено</h3>
                    <p className="mt-2 text-sm text-black/55">Попробуй изменить запрос или выбрать другой фильтр.</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </Section>
  );
}

function CourtIndexRow({ court, active, onSelect }: { court: Court; active: boolean; onSelect: () => void }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.32, ease: easeOut }}
      className={`index-row ${active ? "is-active" : ""}`}
      onMouseEnter={onSelect}
    >
      <button type="button" onClick={onSelect} className="interactive-link index-name">
        <span aria-hidden="true" />
        <strong>{court.title}</strong>
        <small>{court.address}</small>
      </button>
      <button type="button" onClick={onSelect} className="interactive-link index-cell">
        {court.district}
      </button>
      <button type="button" onClick={onSelect} className="interactive-link index-cell">
        {typeLabels[court.type]}
      </button>
      <a className="interactive-link index-route" href={mapsUrl(court.mapQuery)} target="_blank" rel="noreferrer">
        Открыть
      </a>
    </motion.div>
  );
}

function WhySection() {
  return (
    <Section className="relative bg-[var(--black)] py-24 sm:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }} className="grid gap-10 lg:grid-cols-[.76fr_1.24fr]">
          <p className="text-[11px] uppercase tracking-[.28em] text-[var(--court-light)]">Зачем это нужно</p>
          <div>
            <h2 className="max-w-[1000px] text-[clamp(2rem,4.2vw,4.2rem)] font-black uppercase leading-[.98] tracking-normal">
              Город играет, когда есть где встретиться
            </h2>
            <p className="mt-8 max-w-[900px] text-base leading-8 text-[var(--gray)]">
              В Хабаровске есть площадки во дворах, парках, спортивных зонах и крытых центрах. Но найти подходящее место не всегда просто: где-то нет точного адреса, где-то непонятно состояние покрытия, а где-то площадка спрятана внутри района. KHV Courts собирает баскетбольные точки города в одном месте.
            </p>
          </div>
        </motion.div>
        <div className="mt-12 grid grid-cols-1 gap-px bg-white/12 lg:grid-cols-4">
          {projectCards.map(([title, text], index) => (
            <InfoTile key={title} title={title} text={text} index={index} />
          ))}
        </div>
      </div>
    </Section>
  );
}

function FormatsSection() {
  return (
    <Section className="relative bg-[var(--primary)] py-24 sm:py-32">
      <CourtLines className="absolute right-[-26vw] top-10 h-[520px] w-[760px] rotate-[-12deg] opacity-20" />
      <div className="relative mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }} className="mb-12 max-w-[900px]">
          <p className="mb-5 text-[11px] uppercase tracking-[.28em] text-[var(--court-light)]">Типы площадок</p>
          <h2 className="max-w-[900px] text-[clamp(2rem,4.2vw,4.2rem)] font-black uppercase leading-[.98] tracking-normal">Выбирай формат игры</h2>
          <p className="mt-7 max-w-[860px] text-base leading-8 text-[var(--gray)]">
            Для быстрой тренировки, вечернего стритбола или полноценной игры в зале у каждой площадки свой ритм.
          </p>
        </motion.div>
        <div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr_1fr]">
          {formatCards.map(([title, text], index) => (
            <motion.article
              key={title}
              variants={reveal}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.24 }}
              className="min-h-[320px] border border-white/12 bg-white/[.035] p-7 transition-colors duration-500 hover:bg-white/[.06]"
            >
              <span className="text-[11px] uppercase tracking-[.28em] text-[var(--court-light)]">0{index + 1}</span>
              <h3 className="mt-12 text-4xl font-black uppercase leading-none">{title}</h3>
              <p className="mt-6 text-base leading-7 text-[var(--gray)]">{text}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </Section>
  );
}

function FeaturedSection() {
  const featured = courts.filter((court) => court.featured).slice(0, 4);

  return (
    <Section className="bg-[var(--black)] py-24 sm:py-32">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }} className="mb-12 flex flex-col justify-between gap-6 border-b border-white/12 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="mb-5 text-[11px] uppercase tracking-[.28em] text-[var(--court-light)]">Избранные площадки</p>
            <h2 className="max-w-[900px] text-[clamp(2rem,4.2vw,4.2rem)] font-black uppercase leading-[.98] tracking-normal">Площадки, с которых можно начать</h2>
          </div>
          <a href="#map" className="interactive-link button-ghost w-max">
            Смотреть на карте
          </a>
        </motion.div>
        <div className="grid gap-5 md:grid-cols-2">
          {featured.map((court) => (
            <motion.article key={court.id} variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.22 }} className="border border-white/12 bg-white/[.035] p-6">
              <p className="text-[11px] uppercase tracking-[.24em] text-[var(--court-light)]">{typeLabels[court.type]}</p>
              <h3 className="mt-5 text-3xl font-black uppercase leading-none">{court.title}</h3>
              <p className="mt-4 text-sm leading-6 text-[var(--gray)]">{court.description}</p>
              <p className="mt-5 text-xs uppercase tracking-[.16em] text-white/45">{court.address}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </Section>
  );
}

function HowToChooseSection() {
  return (
    <Section className="bg-[var(--primary)] py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:px-12">
        <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }}>
          <p className="mb-5 text-[11px] uppercase tracking-[.28em] text-[var(--court-light)]">Выбор площадки</p>
          <h2 className="max-w-[900px] text-[clamp(2rem,4.2vw,4.2rem)] font-black uppercase leading-[.98] tracking-normal">Как выбрать площадку</h2>
          <p className="mt-7 max-w-[760px] text-base leading-8 text-[var(--gray)]">
            Не каждая точка подходит под один и тот же формат игры. Смотри на тип площадки, район, покрытие и доступность.
          </p>
        </motion.div>
        <div className="space-y-3">
          {steps.map(([title, text], index) => (
            <motion.article key={title} variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }} className="grid gap-5 border border-white/12 bg-white/[.035] p-5 sm:grid-cols-[80px_1fr]">
              <span className="font-mono text-5xl leading-none text-[var(--court-light)]">0{index + 1}</span>
              <div>
                <h3 className="text-2xl font-black uppercase">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--gray)]">{text}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </Section>
  );
}

function AddCourtSection() {
  const [sent, setSent] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <Section id="add" className="bg-[var(--black)] py-24 sm:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 sm:px-8 lg:grid-cols-[.82fr_1.18fr] lg:px-12">
        <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }}>
          <p className="mb-5 text-[11px] uppercase tracking-[.28em] text-[var(--court-light)]">Добавить площадку</p>
          <h2 className="max-w-[900px] text-[clamp(2rem,4.2vw,4.2rem)] font-black uppercase leading-[.98] tracking-normal">Знаешь площадку, которой нет на карте?</h2>
          <p className="mt-7 max-w-[760px] text-base leading-8 text-[var(--gray)]">
            Городские баскетбольные точки часто появляются во дворах, школах, парках и новых жилых районах. Отправь место в список, чтобы его можно было проверить и добавить.
          </p>
        </motion.div>
        <motion.form variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.18 }} onSubmit={handleSubmit} className="grid gap-4 border border-white/12 bg-white/[.035] p-5 sm:p-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Название площадки" />
            <FormField label="Район" />
          </div>
          <FormField label="Адрес или ориентир" />
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm text-white/72">
              Тип площадки
              <select className="h-12 border border-white/12 bg-[var(--black)] px-3 text-white outline-none focus:border-[var(--court)]">
                <option>Уличная</option>
                <option>Крытая</option>
                <option>Мультиспорт</option>
              </select>
            </label>
            <FormField label="Ссылка на карты" />
          </div>
          <label className="grid gap-2 text-sm text-white/72">
            Комментарий
            <textarea className="min-h-28 resize-none border border-white/12 bg-[var(--black)] p-3 text-white outline-none focus:border-[var(--court)]" />
          </label>
          <button className="interactive-link button-court w-max" type="submit">
            Добавить площадку
          </button>
          {sent ? <p className="border border-[var(--court)] bg-[var(--court)]/10 p-4 text-sm text-[var(--court-light)]">Спасибо! Площадка отправлена на проверку.</p> : null}
        </motion.form>
      </div>
    </Section>
  );
}

function FormField({ label }: { label: string }) {
  return (
    <label className="grid gap-2 text-sm text-white/72">
      {label}
      <input className="h-12 border border-white/12 bg-[var(--black)] px-3 text-white outline-none focus:border-[var(--court)]" />
    </label>
  );
}

function CTASection() {
  return (
    <Section id="cta" className="relative isolate min-h-[82dvh] overflow-hidden bg-[var(--primary)] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <img className="absolute inset-0 -z-30 h-full w-full object-cover opacity-22 saturate-50" src="https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=2200&q=82" alt="" loading="lazy" />
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(90deg,rgba(7,22,46,.98),rgba(7,22,46,.82)_55%,rgba(2,6,23,.92))]" />
      <CourtLines className="absolute bottom-[-140px] right-[-120px] -z-10 h-[620px] w-[820px] opacity-30" />
      <motion.div variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }} className="mx-auto flex min-h-[54dvh] max-w-[1400px] flex-col justify-end">
        <p className="mb-5 text-[11px] uppercase tracking-[.28em] text-[var(--court-light)]">Финальный пас</p>
        <h2 className="max-w-[900px] text-[clamp(2.4rem,5vw,5.2rem)] font-black uppercase leading-[.96] tracking-normal">
          Мяч уже в игре
        </h2>
        <p className="mt-7 max-w-[760px] text-base leading-8 text-[var(--gray)]">
          Открой карту, найди ближайшую площадку и собери свою пятёрку сегодня.
        </p>
        <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
          <a className="interactive-link button-court w-max" href="#map">
            Найти площадку
          </a>
          <a className="interactive-link button-ghost w-max" href="#add">
            Добавить новую точку
          </a>
        </div>
        <p className="mt-14 text-xs uppercase tracking-[.2em] text-white/42">KHV Courts — городская карта для тех, кто играет.</p>
      </motion.div>
    </Section>
  );
}

function AuthorQuoteSection() {
  return (
    <section className="author-quote-section">
      <motion.figure variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.25 }} className="author-quote-card">
        <img className="author-quote-bg" src="/images/vladislav-grevtsov-card.jpg" alt="" loading="lazy" />
        <figcaption>
          <span className="author-quote-mark" aria-hidden="true" />
          <blockquote>Я сделал этот сайт быстрее, чем успел остыть мой кофе.</blockquote>
          <p>Владислав Гревцов</p>
          <small>KHV Courts</small>
        </figcaption>
      </motion.figure>
    </section>
  );
}

function InfoTile({ title, text, index }: { title: string; text: string; index: number }) {
  return (
    <motion.article variants={reveal} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.24 }} className="min-h-[250px] bg-[var(--black)] p-7">
      <span className="text-[11px] uppercase tracking-[.28em] text-[var(--court-light)]">0{index + 1}</span>
      <h3 className="mt-10 text-3xl font-black uppercase leading-none">{title}</h3>
      <p className="mt-5 text-sm leading-6 text-[var(--gray)]">{text}</p>
    </motion.article>
  );
}

function Section({ children, className = "", id }: { children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={`relative ${className}`}>
      {children}
    </section>
  );
}

function CourtLines({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 900 620" fill="none" aria-hidden="true">
      <path d="M22 586V34h856v552H22Z" stroke="currentColor" strokeWidth="2" className="text-[var(--court)]" />
      <path d="M450 34v552" stroke="currentColor" strokeWidth="2" className="text-[var(--court)]" />
      <circle cx="450" cy="310" r="94" stroke="currentColor" strokeWidth="2" className="text-[var(--court)]" />
      <path d="M22 176h160v268H22M878 176H718v268h160" stroke="currentColor" strokeWidth="2" className="text-[var(--court)]" />
      <path d="M182 236a84 84 0 0 1 0 148M718 236a84 84 0 0 0 0 148" stroke="currentColor" strokeWidth="2" className="text-[var(--court)]" />
      <path d="M22 250h46v120H22M878 250h-46v120h46" stroke="currentColor" strokeWidth="2" className="text-[var(--court-light)]" />
    </svg>
  );
}

function NoiseLayer() {
  return <div className="pointer-events-none fixed inset-0 z-[2] opacity-[.075] mix-blend-screen noise-layer" aria-hidden="true" />;
}

function BasketballCursor() {
  const dot = useRef<HTMLDivElement | null>(null);
  const pos = useRef({ x: 0, y: 0 });
  const smooth = useRef({ x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    setIsFinePointer(window.matchMedia("(min-width: 769px) and (hover: hover) and (pointer: fine)").matches);
  }, []);

  useEffect(() => {
    if (!isFinePointer) return;

    const move = (event: MouseEvent) => {
      pos.current = { x: event.clientX, y: event.clientY };
    };

    const enter = () => setActive(true);
    const leave = () => setActive(false);
    const nodes = Array.from(document.querySelectorAll("a, button, .interactive-link"));

    window.addEventListener("mousemove", move);
    nodes.forEach((node) => {
      node.addEventListener("mouseenter", enter);
      node.addEventListener("mouseleave", leave);
    });

    let frame = 0;
    const tick = () => {
      smooth.current.x += (pos.current.x - smooth.current.x) * 0.18;
      smooth.current.y += (pos.current.y - smooth.current.y) * 0.18;
      if (dot.current) {
        dot.current.style.transform = `translate3d(${smooth.current.x}px, ${smooth.current.y}px, 0) translate(-50%, -50%) scale(${active ? 1.28 : 1})`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("mousemove", move);
      nodes.forEach((node) => {
        node.removeEventListener("mouseenter", enter);
        node.removeEventListener("mouseleave", leave);
      });
    };
  }, [active, isFinePointer]);

  if (!isFinePointer) return null;

  return (
    <div ref={dot} className="pointer-events-none fixed left-0 top-0 z-[80] h-9 w-9 transition-transform duration-200 ease-out" aria-hidden="true">
      <svg viewBox="0 0 64 64" className="h-full w-full drop-shadow-[0_10px_20px_rgba(2,6,23,.36)]">
        <circle cx="32" cy="32" r="29" fill="#C48745" stroke="#F8FAFC" strokeWidth="2" />
        <path d="M12 22c15 5 26 4 40-8M11 42c15-6 28-5 43 5M32 3c-8 17-8 39 0 58M8 32h48" stroke="#07162E" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  );
}

function mapsUrl(query: string) {
  return `https://yandex.ru/maps/?text=${encodeURIComponent(query)}`;
}
