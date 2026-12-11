import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import {
ArrowLeft, ArrowRight, BookOpen, Check, Clock, Eraser, Lock, Maximize,
Moon, Pencil, Play, RotateCcw, Shield, Star, Trophy, Volume2, X,
} from "lucide-react";
import { api, type ApiResponse } from "./api";
import { AUDIO, IMG } from "./assets-index";
import {
ANIMALS, BIRDS, BN_CONSONANTS, BN_VOWELS, BODY_PARTS, CARD_TINTS, COLOURS,
DAYS, EN_LETTERS, FRUITS, NUMBERS, RHYMES, SHAPES, SIMPLE_WORDS, SON_WORDS,
STORIES, VEGETABLES, type Item, type Story,
} from "./content";

// ---------- audio player: one clip at a time, sequences chain ----------
type Listener = () => void;
const player = {
  el: null as HTMLAudioElement | null,
  key: null as string | null,
  queue: [] as string[],
  listeners: new Set<Listener>(),
  emit() {
    this.listeners.forEach((fn) => fn());
  },
  ensure() {
    if (!this.el) {
      this.el = new Audio();
      this.el.addEventListener("ended", () => {
        const next = this.queue.shift();
        if (next) {
          this.start(next);
        } else {
          this.key = null;
          this.emit();
        }
      });
      this.el.addEventListener("error", () => {
        this.key = null;
        this.queue = [];
        this.emit();
      });
    }
    return this.el;
  },
  start(key: string) {
    const src = AUDIO[key];
    if (!src) return;
    const el = this.ensure();
    this.key = key;
    el.src = src;
    void el.play().catch(() => {
      this.key = null;
      this.emit();
    });
    this.emit();
  },
  play(key?: string) {
    if (!key) return;
    this.queue = [];
    this.start(key);
  },
  playSeq(keys: (string | undefined)[]) {
    const real = keys.filter((k): k is string => !!k && !!AUDIO[k]);
    if (real.length === 0) return;
    this.queue = real.slice(1);
    this.start(real[0]!);
  },
  stop() {
    this.queue = [];
    if (this.el) this.el.pause();
    this.key = null;
    this.emit();
  },
  subscribe(fn: Listener) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  },
  getKey() {
    return this.key;
  },
};

function usePlayingKey(): string | null {
  return useSyncExternalStore(
    (fn) => player.subscribe(fn),
    () => player.getKey(),
  );
}

// ---------- shared bits ----------
type Child = "daughter" | "son";
type ProgressData = ApiResponse<typeof api, "getProgress">;

const practicedOnce = new Set<string>();

function usePractice(child: Child) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: async (args: { itemKey: string; stars: number }) =>
      api.markPracticed({ child, itemKey: args.itemKey, stars: args.stars }),
    onError: () => {},
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["progress", child] }),
  });
  const practice = (itemKey: string, stars = 1) => {
    if (stars <= 1) {
      const id = `${child}:${itemKey}`;
      if (practicedOnce.has(id)) return;
      practicedOnce.add(id);
    }
    mutation.mutate({ itemKey, stars });
  };
  return practice;
}

function Stars({ n, size = 20 }: { n: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${n} তারা`}>
      {[1, 2, 3].map((i) => (
        <Star
          key={i}
          size={size}
          className={i <= n ? "fill-[#FFC53D] text-[#E8A100]" : "text-[var(--border)]"}
        />
      ))}
    </span>
  );
}

function PlayButton({
  audioKey,
  label,
  big = false,
  tint = "var(--accent)",
}: {
  audioKey?: string;
  label: string;
  big?: boolean;
  tint?: string;
}) {
  const playing = usePlayingKey();
  const isPlaying = !!audioKey && playing === audioKey;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => (isPlaying ? player.stop() : player.play(audioKey))}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold text-white shadow-md active:scale-95 transition ${big ? "min-h-16 px-8 text-2xl" : "min-h-12 px-5 text-lg"} ${isPlaying ? "anim-wiggle" : ""}`}
      style={{ backgroundColor: tint }}
    >
      <Volume2 size={big ? 30 : 22} />
      {label}
    </button>
  );
}

function ShapeArt({ shape, color = "#FF6B4A" }: { shape: string; color?: string }) {
  const common = "block h-full w-full";
  switch (shape) {
    case "circle":
      return <span className={`${common} rounded-full`} style={{ backgroundColor: color }} />;
    case "square":
      return <span className={`${common} rounded-[18%]`} style={{ backgroundColor: color }} />;
    case "rectangle":
      return (
        <span className="flex h-full w-full items-center">
          <span className="block h-[62%] w-full rounded-[14%]" style={{ backgroundColor: color }} />
        </span>
      );
    case "oval":
      return <span className={`${common} rounded-[50%]`} style={{ backgroundColor: color }} />;
    case "triangle":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden>
          <polygon points="50,6 96,92 4,92" fill={color} strokeLinejoin="round" strokeWidth="6" stroke={color} />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden>
          <polygon points="50,3 62,37 98,37 69,59 80,94 50,72 20,94 31,59 2,37 38,37" fill={color} />
        </svg>
      );
    case "heart":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden>
          <path d="M50 88 C20 62 6 44 6 28 C6 13 17 5 29 5 C39 5 47 11 50 20 C53 11 61 5 71 5 C83 5 94 13 94 28 C94 44 80 62 50 88 Z" fill={color} />
        </svg>
      );
    case "diamond":
      return (
        <svg viewBox="0 0 100 100" className={common} aria-hidden>
          <polygon points="50,4 94,50 50,96 6,50" fill={color} />
        </svg>
      );
    default:
      return <span className={`${common} rounded-full`} style={{ backgroundColor: color }} />;
  }
}

function ItemVisual({ item, large = false }: { item: Item; large?: boolean }) {
  if (item.img && IMG[item.img]) {
    return (
      <img
        src={IMG[item.img]}
        alt={item.en ?? item.bn ?? ""}
        className={`w-full object-cover ${large ? "h-full" : "aspect-[4/3]"}`}
        draggable={false}
      />
    );
  }
  if (item.color) {
    return (
      <span
        className={`block w-full border-4 border-black/10 ${large ? "h-full min-h-40" : "aspect-[4/3]"}`}
        style={{ backgroundColor: item.color, borderRadius: 18 }}
      />
    );
  }
  if (item.shape) {
    return (
      <span className={`flex w-full items-center justify-center p-6 ${large ? "h-full min-h-40" : "aspect-[4/3]"}`}>
        <span className="block h-full max-h-44 w-full max-w-44">
          <ShapeArt shape={item.shape} />
        </span>
      </span>
    );
  }
  if (item.big) {
    return (
      <span
        className={`flex w-full items-center justify-center font-display font-bold text-[var(--text)] ${large ? "h-full min-h-40 text-[7rem] leading-none" : "aspect-[4/3] text-7xl"}`}
      >
        {item.big}
      </span>
    );
  }
  return (
    <span className="flex aspect-[4/3] w-full items-center justify-center px-3 text-center font-display text-4xl font-bold">
      {item.en ?? item.bn}
    </span>
  );
}

// ---------- generic explorer: grid of big cards + big detail view ----------
function Explorer({
  child,
  title,
  items,
  onBack,
  sonMode = false,
}: {
  child: Child;
  title: string;
  items: Item[];
  onBack: () => void;
  sonMode?: boolean;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const practice = usePractice(child);
  const progress = useQuery({
    queryKey: ["progress", child],
    queryFn: () => api.getProgress({ child }),
  });
  const starsByKey = useMemo(() => {
    const map = new Map<string, number>();
    progress.data?.items.forEach((it) => map.set(it.itemKey, it.stars));
    return map;
  }, [progress.data]);

  const open = (i: number) => {
    setSelected(i);
    const item = items[i];
    if (!item) return;
    practice(item.key, 1);
    if (sonMode) player.play(item.audioBn);
    else player.playSeq([item.audioEn, item.audioBn]);
  };

  const step = (delta: number) => {
    if (selected === null) return;
    const next = (selected + delta + items.length) % items.length;
    open(next);
  };

  const item = selected !== null ? items[selected] : undefined;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10">
      <header className="sticky top-0 z-10 -mx-4 flex items-center gap-3 bg-[var(--bg)]/95 px-4 pt-safe pb-3">
        <button
          type="button"
          aria-label="ফিরে যাও"
          onClick={() => {
            player.stop();
            if (selected !== null) setSelected(null);
            else onBack();
          }}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] shadow-md active:scale-95"
        >
          <ArrowLeft size={28} />
        </button>
        <h1 className="min-w-0 flex-1 truncate font-display text-2xl font-bold sm:text-3xl">{title}</h1>
        {!sonMode && progress.data && (
          <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--surface)] px-4 py-2 text-lg font-bold shadow-md">
            <Star size={22} className="fill-[#FFC53D] text-[#E8A100]" />
            {progress.data.totalStars}
          </span>
        )}
      </header>

      {item && selected !== null ? (
        <div className="anim-pop mt-2 overflow-hidden rounded-[28px] bg-[var(--surface)] shadow-lg">
          <div className="max-h-[46vh] overflow-hidden">
            <ItemVisual item={item} large />
          </div>
          <div className="flex flex-col items-center gap-3 px-5 py-5 text-center">
            {item.big && (item.img || item.color || item.shape) && (
              <div className="font-display text-8xl font-bold leading-none">{item.big}</div>
            )}
            {sonMode ? (
              <>
                <div className="font-display text-6xl font-bold">{item.bn}</div>
                <PlayButton audioKey={item.audioBn} label="আবার শোনো" big tint="#0E9594" />
              </>
            ) : (
              <>
                {item.en && <div className="font-display text-4xl font-bold sm:text-5xl">{item.en}</div>}
                {item.bn && <div className="font-display text-4xl font-bold sm:text-5xl">{item.bn}</div>}
                <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
                  {item.audioEn && <PlayButton audioKey={item.audioEn} label="English" big />}
                  {item.audioBn && <PlayButton audioKey={item.audioBn} label="বাংলা" big tint="#0E9594" />}
                  {!item.audioEn && !item.audioBn && item.big && (
                    <PlayButton audioKey={item.audioEn ?? item.audioBn} label="শোনো" big />
                  )}
                </div>
              </>
            )}
            <div className="mt-2 flex w-full items-center justify-between">
              <button
                type="button"
                aria-label="আগেরটা"
                onClick={() => step(-1)}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--space-surface-alt)] shadow active:scale-95"
              >
                <ArrowLeft size={32} />
              </button>
              <span className="text-lg font-semibold text-[var(--dim)]">
                {selected + 1} / {items.length}
              </span>
              <button
                type="button"
                aria-label="পরেরটা"
                onClick={() => step(1)}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--space-surface-alt)] shadow active:scale-95"
              >
                <ArrowRight size={32} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className={`grid gap-4 ${sonMode ? "grid-cols-2 md:grid-cols-3 xl:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"}`}>
          {items.map((it, i) => (
            <button
              key={it.key}
              type="button"
              onClick={() => open(i)}
              className="relative overflow-hidden rounded-[24px] text-left shadow-md transition active:scale-95"
              style={{ backgroundColor: CARD_TINTS[i % CARD_TINTS.length] }}
              aria-label={it.en ?? it.bn ?? it.big ?? it.key}
            >
              <ItemVisual item={it} />
              <span className="block px-3 pb-3 pt-1 text-center">
                {it.big && !sonMode && (
                  <span className="block font-display text-5xl font-bold leading-tight">{it.big}</span>
                )}
                {sonMode ? (
                  <span className="block font-display text-3xl font-bold">{it.bn}</span>
                ) : (
                  <>
                    {it.en && <span className="block font-display text-2xl font-bold leading-tight">{it.en}</span>}
                    {it.bn && <span className="block font-display text-2xl font-bold leading-tight">{it.bn}</span>}
                  </>
                )}
              </span>
              {!sonMode && (starsByKey.get(it.key) ?? 0) > 0 && (
                <span className="absolute right-2 top-2 rounded-full bg-white/90 px-2 py-0.5 shadow">
                  <Stars n={starsByKey.get(it.key) ?? 0} size={14} />
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- rhymes & stories reader ----------
function Reader({
  child,
  title,
  stories,
  onBack,
}: {
  child: Child;
  title: string;
  stories: Story[];
  onBack: () => void;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const practice = usePractice(child);
  const playing = usePlayingKey();
  const story = openIdx !== null ? stories[openIdx] : undefined;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-10">
      <header className="sticky top-0 z-10 -mx-4 flex items-center gap-3 bg-[var(--bg)]/95 px-4 pt-safe pb-3">
        <button
          type="button"
          aria-label="ফিরে যাও"
          onClick={() => {
            player.stop();
            if (openIdx !== null) setOpenIdx(null);
            else onBack();
          }}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] shadow-md active:scale-95"
        >
          <ArrowLeft size={28} />
        </button>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
      </header>

      {story ? (
        <article className="anim-pop overflow-hidden rounded-[28px] bg-[var(--surface)] shadow-lg">
          {story.img && IMG[story.img] && (
            <img src={IMG[story.img]} alt="" className="max-h-[38vh] w-full object-cover" />
          )}
          <div className="px-6 py-6">
            <h2 className="font-display text-3xl font-bold">{story.titleBn}</h2>
            <p className="text-lg font-semibold text-[var(--dim)]">{story.titleEn}</p>
            <div className="mt-5 space-y-4">
              {story.lines.map((line, i) => (
                <p key={i} className="text-2xl font-medium leading-relaxed">
                  {line}
                </p>
              ))}
            </div>
            <div className="mt-7 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  if (playing === story.audio) player.stop();
                  else {
                    practice(story.key, 1);
                    player.play(story.audio);
                  }
                }}
                className="inline-flex min-h-16 items-center gap-2 rounded-full bg-[var(--accent)] px-8 text-2xl font-bold text-[var(--on-accent)] shadow-md active:scale-95"
                aria-label={playing === story.audio ? "বন্ধ করো" : "শোনো"}
              >
                {playing === story.audio ? <X size={28} /> : <Play size={28} />}
                {playing === story.audio ? "বন্ধ করো" : "শোনো 🔊"}
              </button>
            </div>
          </div>
        </article>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {stories.map((s, i) => (
            <button
              key={s.key}
              type="button"
              onClick={() => {
                setOpenIdx(i);
                practice(s.key, 1);
                player.play(s.audio);
              }}
              className="overflow-hidden rounded-[24px] text-left shadow-md transition active:scale-95"
              style={{ backgroundColor: CARD_TINTS[i % CARD_TINTS.length] }}
            >
              {s.img && IMG[s.img] && (
                <img src={IMG[s.img]} alt="" className="aspect-[16/8] w-full object-cover" />
              )}
              <span className="block px-5 py-4">
                <span className="block font-display text-2xl font-bold">{s.titleBn}</span>
                <span className="block text-lg font-semibold text-[var(--dim)]">{s.titleEn}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------- tracing ----------
type TraceSet = { id: string; label: string; glyphs: { glyph: string; audio?: string }[] };

const TRACE_SETS: TraceSet[] = [
  {
    id: "en",
    label: "ABC",
    glyphs: EN_LETTERS.map((it) => ({ glyph: it.big!, audio: it.audioEn })),
  },
  {
    id: "bnv",
    label: "স্বরবর্ণ",
    glyphs: BN_VOWELS.map((it) => ({ glyph: it.big!, audio: it.audioBn })),
  },
  {
    id: "bnc",
    label: "ব্যঞ্জনবর্ণ",
    glyphs: BN_CONSONANTS.map((it) => ({ glyph: it.big!, audio: it.audioBn })),
  },
  {
    id: "num",
    label: "১২৩",
    glyphs: NUMBERS.map((it, i) => ({ glyph: String(i + 1), audio: it.audioEn })),
  },
];

function Tracing({ onBack }: { onBack: () => void }) {
  const [setId, setSetId] = useState("en");
  const [idx, setIdx] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const set = TRACE_SETS.find((s) => s.id === setId) ?? TRACE_SETS[0]!;
  const current = set.glyphs[idx] ?? set.glyphs[0]!;

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  useEffect(() => {
    clear();
    player.play(current.audio);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, setId]);

  const pos = (e: React.PointerEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const onDown = (e: React.PointerEvent) => {
    drawing.current = true;
    last.current = pos(e);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drawing.current || !last.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const p = pos(e);
    ctx.strokeStyle = "#FF6B4A";
    ctx.lineWidth = 30;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.current.x, last.current.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last.current = p;
  };
  const onUp = () => {
    drawing.current = false;
    last.current = null;
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-10">
      <header className="sticky top-0 z-10 -mx-4 flex items-center gap-3 bg-[var(--bg)]/95 px-4 pt-safe pb-3">
        <button
          type="button"
          aria-label="ফিরে যাও"
          onClick={() => {
            player.stop();
            onBack();
          }}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] shadow-md active:scale-95"
        >
          <ArrowLeft size={28} />
        </button>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">✏️ হাতে লিখি · Tracing</h1>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        {TRACE_SETS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => {
              setSetId(s.id);
              setIdx(0);
            }}
            className={`min-h-12 rounded-full px-5 font-display text-xl font-bold shadow active:scale-95 ${s.id === setId ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface)]"}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-[520px] overflow-hidden rounded-[28px] bg-[var(--surface)] shadow-lg">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center font-display font-bold text-[var(--border)]"
          style={{ fontSize: "min(58vw, 340px)", lineHeight: 1 }}
        >
          {current.glyph}
        </div>
        <canvas
          ref={canvasRef}
          width={640}
          height={640}
          className="absolute inset-0 h-full w-full touch-none"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          aria-label={`${current.glyph} আঁকার জায়গা`}
        />
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="আগেরটা"
          onClick={() => setIdx((v) => (v - 1 + set.glyphs.length) % set.glyphs.length)}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--surface)] shadow-md active:scale-95"
        >
          <ArrowLeft size={30} />
        </button>
        <div className="flex gap-3">
          <PlayButton audioKey={current.audio} label="শোনো" tint="#0E9594" />
          <button
            type="button"
            onClick={clear}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--surface)] px-5 text-lg font-bold shadow-md active:scale-95"
          >
            <Eraser size={22} /> মুছো
          </button>
        </div>
        <button
          type="button"
          aria-label="পরেরটা"
          onClick={() => setIdx((v) => (v + 1) % set.glyphs.length)}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--surface)] shadow-md active:scale-95"
        >
          <ArrowRight size={30} />
        </button>
      </div>
      <p className="mt-4 text-center text-xl font-semibold text-[var(--dim)]">
        আঙুল দিয়ে অক্ষরের ওপর দিয়ে আঁকো! · Trace the letter with your finger
      </p>
    </div>
  );
}

// ---------- quiz ----------
type QuizSet = {
  id: string;
  label: string;
  items: Item[];
  lang: "en" | "bn";
  prompt: (it: Item) => string | undefined;
};

const QUIZ_SETS: QuizSet[] = [
  { id: "en", label: "ABC কুইজ", items: EN_LETTERS, lang: "en", prompt: (it) => it.audioEn },
  {
    id: "bn",
    label: "বাংলা বর্ণ কুইজ",
    items: [...BN_VOWELS, ...BN_CONSONANTS],
    lang: "bn",
    prompt: (it) => it.audioBn,
  },
  { id: "num", label: "সংখ্যা কুইজ · Numbers", items: NUMBERS, lang: "en", prompt: (it) => it.audioEn },
  { id: "ani", label: "পশু কুইজ · Animals", items: ANIMALS, lang: "en", prompt: (it) => it.audioEn },
  { id: "fru", label: "ফল কুইজ · Fruits", items: FRUITS, lang: "en", prompt: (it) => it.audioEn },
  { id: "col", label: "রং কুইজ · Colours", items: COLOURS, lang: "en", prompt: (it) => it.audioEn },
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function Quiz({ onBack }: { onBack: () => void }) {
  const [setId, setSetId] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [earned, setEarned] = useState(0);
  const practice = usePractice("daughter");
  const set = QUIZ_SETS.find((s) => s.id === setId);

  const questions = useMemo(() => {
    if (!set) return [];
    return shuffle(set.items)
      .slice(0, 5)
      .map((target) => {
        const others = shuffle(set.items.filter((it) => it.key !== target.key)).slice(0, 2);
        return { target, options: shuffle([target, ...others]) };
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setId, round]);

  const q = questions[qIdx];

  useEffect(() => {
    if (q && !picked) {
      const t = setTimeout(() => player.play(set?.prompt(q.target)), 350);
      return () => clearTimeout(t);
    }
  }, [qIdx, setId, round]); // eslint-disable-line react-hooks/exhaustive-deps

  const startSet = (id: string) => {
    setSetId(id);
    setRound((r) => r + 1);
    setQIdx(0);
    setPicked(null);
    setTries(0);
    setEarned(0);
  };

  const choose = (it: Item) => {
    if (!q || picked) return;
    if (it.key === q.target.key) {
      const stars = tries === 0 ? 3 : tries === 1 ? 2 : 1;
      setPicked(it.key);
      setEarned((e) => e + stars);
      practice(q.target.key, stars);
      player.play(set?.lang === "bn" ? "praise-bn" : "praise-en");
    } else {
      setTries((t) => t + 1);
      player.play(set?.prompt(q.target));
    }
  };

  const next = () => {
    setPicked(null);
    setTries(0);
    setQIdx((i) => i + 1);
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-10">
      <header className="sticky top-0 z-10 -mx-4 flex items-center gap-3 bg-[var(--bg)]/95 px-4 pt-safe pb-3">
        <button
          type="button"
          aria-label="ফিরে যাও"
          onClick={() => {
            player.stop();
            if (setId) setSetId(null);
            else onBack();
          }}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] shadow-md active:scale-95"
        >
          <ArrowLeft size={28} />
        </button>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">🏆 খেলা · Quiz</h1>
        {setId && (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-4 py-2 text-lg font-bold shadow-md">
            <Star size={22} className="fill-[#FFC53D] text-[#E8A100]" /> {earned}
          </span>
        )}
      </header>

      {!set ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {QUIZ_SETS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => startSet(s.id)}
              className="rounded-[24px] px-6 py-7 text-left font-display text-2xl font-bold shadow-md transition active:scale-95"
              style={{ backgroundColor: CARD_TINTS[i % CARD_TINTS.length] }}
            >
              {s.label}
            </button>
          ))}
        </div>
      ) : !q ? (
        <div className="anim-pop rounded-[28px] bg-[var(--surface)] px-6 py-10 text-center shadow-lg">
          <Trophy size={72} className="mx-auto text-[#E8A100]" />
          <p className="mt-4 font-display text-4xl font-bold">সাবাশ! 🎉</p>
          <p className="mt-2 text-2xl font-semibold">
            তুমি পেয়েছ <Star size={24} className="inline fill-[#FFC53D] text-[#E8A100]" /> {earned} তারা!
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => startSet(set.id)}
              className="inline-flex min-h-14 items-center gap-2 rounded-full bg-[var(--accent)] px-7 text-xl font-bold text-[var(--on-accent)] shadow-md active:scale-95"
            >
              <RotateCcw size={24} /> আবার খেলো
            </button>
            <button
              type="button"
              onClick={() => setSetId(null)}
              className="min-h-14 rounded-full bg-[var(--space-surface-alt)] px-7 text-xl font-bold shadow-md active:scale-95"
            >
              অন্য খেলা
            </button>
          </div>
        </div>
      ) : (
        <div>
          <p className="text-center font-display text-2xl font-bold">
            প্রশ্ন {qIdx + 1} / {questions.length} — শোনো, এটা কোনটা?
          </p>
          <div className="mt-4 flex justify-center">
            <PlayButton audioKey={set.prompt(q.target)} label="আবার শোনো" big tint="#7C5CBF" />
          </div>
          <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
            {q.options.map((it) => {
              const isTarget = it.key === q.target.key;
              const showRight = picked && isTarget;
              return (
                <button
                  key={it.key}
                  type="button"
                  onClick={() => choose(it)}
                  aria-label={it.en ?? it.bn ?? it.big ?? it.key}
                  className={`relative overflow-hidden rounded-[24px] shadow-md transition active:scale-95 ${showRight ? "anim-star ring-4 ring-[#22C55E]" : ""}`}
                  style={{ backgroundColor: CARD_TINTS[0] }}
                >
                  <ItemVisual item={it} />
                  <span className="block px-2 pb-3 text-center">
                    {it.big && <span className="block font-display text-4xl font-bold">{it.big}</span>}
                    {!it.big && it.en && <span className="block font-display text-xl font-bold">{it.en}</span>}
                    {!it.big && !it.en && it.bn && <span className="block font-display text-xl font-bold">{it.bn}</span>}
                  </span>
                  {showRight && (
                    <span className="absolute right-2 top-2 rounded-full bg-[#22C55E] p-1.5 text-white shadow">
                      <Check size={22} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {picked ? (
            <div className="mt-6 text-center">
              <p className="anim-pop font-display text-3xl font-bold text-[#22C55E]">ঠিক হয়েছে! ⭐</p>
              <button
                type="button"
                onClick={next}
                className="mt-4 inline-flex min-h-14 items-center gap-2 rounded-full bg-[var(--accent)] px-8 text-xl font-bold text-[var(--on-accent)] shadow-md active:scale-95"
              >
                পরেরটা <ArrowRight size={24} />
              </button>
            </div>
          ) : tries > 0 ? (
            <p className="mt-6 text-center text-2xl font-semibold text-[var(--dim)]">
              আবার চেষ্টা করো! আবার শুনে নাও 👂
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}

// ---------- parent PIN gate ----------
function PinPad({ onDigit, onDelete, onOk, okEnabled }: {
  onDigit: (d: string) => void;
  onDelete: () => void;
  onOk: () => void;
  okEnabled: boolean;
}) {
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];
  return (
    <div className="mx-auto grid w-full max-w-[300px] grid-cols-3 gap-3">
      {keys.map((k, i) => {
        if (k === "") return <span key={i} />;
        if (k === "del") {
          return (
            <button
              key={i}
              type="button"
              aria-label="মুছো"
              onClick={onDelete}
              className="flex min-h-16 items-center justify-center rounded-full bg-[var(--surface)] font-display text-2xl font-bold shadow active:scale-95"
            >
              ⌫
            </button>
          );
        }
        return (
          <button
            key={i}
            type="button"
            aria-label={`সংখ্যা ${k}`}
            onClick={() => onDigit(k)}
            className="min-h-16 rounded-full bg-[var(--surface)] font-display text-3xl font-bold shadow active:scale-95"
          >
            {k}
          </button>
        );
      })}
      <button
        type="button"
        onClick={onOk}
        disabled={!okEnabled}
        className="col-span-3 min-h-14 rounded-full bg-[var(--accent)] font-display text-xl font-bold text-[var(--on-accent)] shadow-md active:scale-95 disabled:opacity-40"
      >
        ঠিক আছে · OK
      </button>
    </div>
  );
}

function ParentGate({
  pinSet,
  onSuccess,
  onCancel,
}: {
  pinSet: boolean;
  onSuccess: (pin: string) => void;
  onCancel: () => void;
}) {
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [stage, setStage] = useState<"enter" | "confirm">("enter");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const value = stage === "enter" ? pin : confirm;
  const setValue = stage === "enter" ? setPin : setConfirm;

  const digit = (d: string) => {
    setError("");
    if (value.length < 6) setValue(value + d);
  };

  const ok = async () => {
    if (value.length < 4) {
      setError("PIN কমপক্ষে ৪ সংখ্যার হতে হবে · PIN must be at least 4 digits");
      return;
    }
    if (!pinSet) {
      if (stage === "enter") {
        setStage("confirm");
        return;
      }
      if (confirm !== pin) {
        setError("দুটি PIN মিলছে না, আবার চেষ্টা করুন · The two PINs do not match");
        setConfirm("");
        setStage("enter");
        setPin("");
        return;
      }
      setBusy(true);
      try {
        await api.setParentPin({ pin });
        onSuccess(pin);
      } catch {
        setError("PIN সেট করা যায়নি, আবার চেষ্টা করুন · Could not set the PIN, try again");
      } finally {
        setBusy(false);
      }
      return;
    }
    setBusy(true);
    try {
      const res = await api.verifyParentPin({ pin: value });
      if (res.ok) onSuccess(value);
      else {
        setError("ভুল PIN · Wrong PIN");
        setPin("");
      }
    } catch {
      setError("আবার চেষ্টা করুন · Please try again");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col items-center justify-center px-4 pb-10">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[var(--surface)] shadow-lg">
        <Lock size={38} className="text-[var(--accent)]" />
      </span>
      <h1 className="mt-5 text-center font-display text-3xl font-bold">
        {pinSet
          ? "বাবা-মায়ের PIN দিন"
          : stage === "enter"
            ? "নতুন PIN তৈরি করুন"
            : "PIN আবার দিন"}
      </h1>
      <p className="mt-2 text-center text-lg font-medium text-[var(--dim)]">
        {pinSet
          ? "Enter your parent PIN"
          : "Parents: choose a 4–6 digit PIN. Children cannot open this part without it."}
      </p>
      <div className="my-6 flex gap-3" aria-hidden>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={`h-4 w-4 rounded-full ${i < value.length ? "bg-[var(--accent)]" : "bg-[var(--border)]"}`}
          />
        ))}
      </div>
      {error && (
        <p role="alert" className="mb-4 text-center text-lg font-semibold text-red-500">
          {error}
        </p>
      )}
      <PinPad
        onDigit={digit}
        onDelete={() => setValue(value.slice(0, -1))}
        onOk={() => void ok()}
        okEnabled={!busy && value.length >= 4}
      />
      <button
        type="button"
        onClick={onCancel}
        className="mt-6 min-h-12 px-6 text-lg font-bold text-[var(--dim)]"
      >
        বাতিল · Cancel
      </button>
    </div>
  );
}

// ---------- parent section ----------
function ParentSection({
  pin,
  screenTimeMinutes,
  onExtend,
  onBack,
}: {
  pin: string;
  screenTimeMinutes: number;
  onExtend: () => void;
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const daughter = useQuery({ queryKey: ["progress", "daughter"], queryFn: () => api.getProgress({ child: "daughter" }) });
  const son = useQuery({ queryKey: ["progress", "son"], queryFn: () => api.getProgress({ child: "son" }) });
  const [note, setNote] = useState("");
  const [confirmReset, setConfirmReset] = useState<Child | null>(null);
  const [curPin, setCurPin] = useState("");
  const [newPin, setNewPin] = useState("");

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ["progress"] });
    void queryClient.invalidateQueries({ queryKey: ["parent-settings"] });
  };

  const setTime = useMutation({
    mutationFn: async (minutes: number) => api.setScreenTime({ pin, minutes }),
    onSuccess: (_d, minutes) => {
      setNote(minutes === 0 ? "স্ক্রিন টাইম সীমা বন্ধ করা হয়েছে · Screen-time limit off" : `সীমা সেট হয়েছে: ${minutes} মিনিট · Limit set to ${minutes} minutes`);
      invalidateAll();
    },
    onError: () => setNote("হয়নি, আবার চেষ্টা করুন · Failed, try again"),
  });

  const reset = useMutation({
    mutationFn: async (child: Child) => api.resetProgress({ child, pin }),
    onSuccess: () => {
      setConfirmReset(null);
      setNote("অগ্রগতি মুছে ফেলা হয়েছে · Progress cleared");
      invalidateAll();
    },
    onError: () => setNote("হয়নি, আবার চেষ্টা করুন · Failed, try again"),
  });

  const changePin = useMutation({
    mutationFn: async () => api.changeParentPin({ currentPin: curPin, newPin }),
    onSuccess: () => {
      setCurPin("");
      setNewPin("");
      setNote("PIN বদলে গেছে · PIN changed");
    },
    onError: () => setNote("PIN বদলানো যায়নি — বর্তমান PIN ঠিক আছে তো? · Could not change PIN — check the current PIN"),
  });

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    else void document.documentElement.requestFullscreen().catch(() => {});
  };

  const childCard = (child: Child, label: string, data: ProgressData | undefined) => (
    <div className="rounded-[24px] bg-[var(--surface)] p-5 shadow-md">
      <h3 className="font-display text-2xl font-bold">{label}</h3>
      <p className="mt-2 text-xl font-semibold">
        ⭐ মোট তারা · Total stars: <b>{data?.totalStars ?? 0}</b>
      </p>
      <p className="text-lg text-[var(--dim)]">
        শেখা হয়েছে · Items practiced: {data?.items.length ?? 0}
      </p>
      {confirmReset === child ? (
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => reset.mutate(child)}
            className="min-h-12 rounded-full bg-red-500 px-5 font-bold text-white shadow active:scale-95"
          >
            হ্যাঁ, মুছে ফেলুন · Yes, clear
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(null)}
            className="min-h-12 rounded-full bg-[var(--space-surface-alt)] px-5 font-bold shadow active:scale-95"
          >
            না · No
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmReset(child)}
          className="mt-4 min-h-12 rounded-full bg-[var(--space-surface-alt)] px-5 font-bold shadow active:scale-95"
        >
          <RotateCcw size={18} className="mr-1 inline" /> অগ্রগতি মুছুন · Reset progress
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-12">
      <header className="sticky top-0 z-10 -mx-4 flex items-center gap-3 bg-[var(--bg)]/95 px-4 pt-safe pb-3">
        <button
          type="button"
          aria-label="বাচ্চাদের পর্দায় ফিরুন"
          onClick={onBack}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] shadow-md active:scale-95"
        >
          <ArrowLeft size={28} />
        </button>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          <Shield size={26} className="mr-1 inline text-[var(--accent)]" /> বাবা-মায়ের অংশ · Parents
        </h1>
      </header>

      {note && (
        <p role="status" className="mb-4 rounded-2xl bg-[var(--surface)] px-4 py-3 text-lg font-semibold shadow">
          {note}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {childCard("daughter", "মেয়ে · Daughter (৫ বছর)", daughter.data)}
        {childCard("son", "ছেলে · Son (২.৫ বছর)", son.data)}
      </div>

      <div className="mt-4 rounded-[24px] bg-[var(--surface)] p-5 shadow-md">
        <h3 className="font-display text-2xl font-bold">
          <Clock size={24} className="mr-1 inline" /> স্ক্রিন টাইম · Screen time
        </h3>
        <p className="mt-1 text-lg text-[var(--dim)]">
          {screenTimeMinutes === 0
            ? "এখন কোনো সীমা নেই · No limit set"
            : `বর্তমান সীমা: ${screenTimeMinutes} মিনিট · Current limit: ${screenTimeMinutes} minutes`}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[0, 15, 20, 30, 45, 60].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setTime.mutate(m)}
              className={`min-h-12 rounded-full px-5 font-display text-lg font-bold shadow active:scale-95 ${screenTimeMinutes === m ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--space-surface-alt)]"}`}
            >
              {m === 0 ? "বন্ধ · Off" : `${m} মিনিট`}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onExtend}
          className="mt-4 min-h-12 rounded-full bg-[#0E9594] px-5 font-bold text-white shadow active:scale-95"
        >
          ⏰ আরও ১৫ মিনিট দিন · Give 15 more minutes
        </button>
      </div>

      <div className="mt-4 rounded-[24px] bg-[var(--surface)] p-5 shadow-md">
        <h3 className="font-display text-2xl font-bold">
          <Maximize size={24} className="mr-1 inline" /> বড় পর্দা · Full screen
        </h3>
        <p className="mt-1 text-lg text-[var(--dim)]">
          বাচ্চাকে ফোন দেওয়ার আগে ফুল-স্ক্রিন চালু করুন · Turn on full screen before handing the phone to your child.
        </p>
        <button
          type="button"
          onClick={toggleFullscreen}
          className="mt-3 min-h-12 rounded-full bg-[var(--space-surface-alt)] px-5 font-bold shadow active:scale-95"
        >
          ফুল-স্ক্রিন চালু/বন্ধ · Toggle full screen
        </button>
      </div>

      <div className="mt-4 rounded-[24px] bg-[var(--surface)] p-5 shadow-md">
        <h3 className="font-display text-2xl font-bold">🔒 ফোন লক করা · Locking the phone</h3>
        <div className="mt-2 space-y-3 text-lg leading-relaxed">
          <p>
            এই অ্যাপের ভিতরে কোনো বিজ্ঞাপন, বাইরের লিংক বা কেনাকাটা নেই — বাচ্চা ট্যাপ করে অ্যাপের
            বাইরে যেতে পারবে না। তবে সত্যি কথা হলো: <b>কোনো ওয়েব অ্যাপ একা Android-এর Home
            বোতাম আটকাতে পারে না।</b> ফোনটাকেই লক করতে নিচের যেকোনো একটা ব্যবহার করুন:
          </p>
          <p>
            <b>১. Screen Pinning (অ্যাপ পিনিং):</b> Settings → Security → App pinning চালু করুন।
            তারপর এই অ্যাপ খুলে Recent Apps বোতামে চাপ দিয়ে অ্যাপটাকে পিন করুন। বাচ্চা অন্য
            অ্যাপে যেতে পারবে না; খুলতে আপনার ফোনের PIN লাগবে।
          </p>
          <p>
            <b>২. Google Kids Space / Family Link:</b> Pixel ও অনেক Android ফোনে Kids Space আছে —
            সেখানে শুধু অনুমোদিত অ্যাপই দেখা যায়। Family Link দিয়ে সময়সীমা ও অ্যাপ নিয়ন্ত্রণ
            করা যায়।
          </p>
          <p className="text-[var(--dim)]">
            This app has no ads, no external links and no purchases. But a web page alone cannot
            block the Android Home button — for a true device lock, use Android Screen Pinning
            (Settings → Security → App pinning) or Google Kids Space / Family Link.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-[24px] bg-[var(--surface)] p-5 shadow-md">
        <h3 className="font-display text-2xl font-bold">PIN বদলান · Change PIN</h3>
        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <label className="flex-1">
            <span className="mb-1 block font-semibold">বর্তমান PIN · Current</span>
            <input
              aria-label="বর্তমান PIN"
              value={curPin}
              onChange={(e) => setCurPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              type="password"
              className="min-h-12 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] px-4 text-xl"
            />
          </label>
          <label className="flex-1">
            <span className="mb-1 block font-semibold">নতুন PIN · New</span>
            <input
              aria-label="নতুন PIN"
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              type="password"
              className="min-h-12 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--bg)] px-4 text-xl"
            />
          </label>
        </div>
        <button
          type="button"
          disabled={curPin.length < 4 || newPin.length < 4 || changePin.isPending}
          onClick={() => changePin.mutate()}
          className="mt-4 min-h-12 rounded-full bg-[var(--accent)] px-6 font-bold text-[var(--on-accent)] shadow active:scale-95 disabled:opacity-40"
        >
          PIN বদলান · Change PIN
        </button>
      </div>

      <button
        type="button"
        onClick={onBack}
        className="mt-6 min-h-14 w-full rounded-full bg-[var(--accent)] font-display text-xl font-bold text-[var(--on-accent)] shadow-md active:scale-95"
      >
        বাচ্চাদের পর্দায় ফিরে যান · Back to the kids' screen
      </button>
    </div>
  );
}

// ---------- screens ----------
type Route =
  | { t: "home" }
  | { t: "daughter" }
  | { t: "son" }
  | { t: "explore"; child: Child; title: string; items: Item[]; sonMode?: boolean }
  | { t: "read"; kind: "rhyme" | "story" }
  | { t: "trace" }
  | { t: "quiz" }
  | { t: "gate"; after: "parent" | "timeup" }
  | { t: "parent" }
  | { t: "timeup" };

function HomeScreen({ go, onParents }: { go: (r: Route) => void; onParents: () => void }) {
  return (
    <div className="mx-auto flex min-h-[92vh] w-full max-w-5xl flex-col px-4 pb-8">
      <div className="flex items-center justify-end gap-2 pt-safe">
        <button
          type="button"
          aria-label="ফুল-স্ক্রিন"
          onClick={() => {
            if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
            else void document.documentElement.requestFullscreen().catch(() => {});
          }}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--surface)] shadow active:scale-95"
        >
          <Maximize size={22} />
        </button>
        <button
          type="button"
          onClick={onParents}
          className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--surface)] px-5 font-bold shadow active:scale-95"
        >
          <Lock size={20} /> বাবা-মা · Parents
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 py-8">
        <h1 className="text-center font-display text-4xl font-bold sm:text-5xl">
          কে শিখবে? <span className="text-[var(--dim)]">Who is learning?</span>
        </h1>
        <div className="grid w-full gap-5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => go({ t: "daughter" })}
            className="rounded-[32px] bg-[#FF6B4A] p-7 text-left text-white shadow-xl transition active:scale-95"
          >
            <span className="text-7xl" aria-hidden>👧</span>
            <span className="mt-3 block font-display text-4xl font-bold">মেয়ে</span>
            <span className="block text-2xl font-semibold opacity-90">Daughter · ৫ বছর</span>
            <span className="mt-3 block text-xl font-medium opacity-90">
              ABC · কখগঘ · সংখ্যা · রং · ছড়া · গল্প · খেলা
            </span>
          </button>
          <button
            type="button"
            onClick={() => go({ t: "son" })}
            className="rounded-[32px] bg-[#0E9594] p-7 text-left text-white shadow-xl transition active:scale-95"
          >
            <span className="text-7xl" aria-hidden>👶</span>
            <span className="mt-3 block font-display text-4xl font-bold">ছেলে</span>
            <span className="block text-2xl font-semibold opacity-90">Son · ২.৫ বছর</span>
            <span className="mt-3 block text-xl font-medium opacity-90">
              ছবি দেখে প্রথম শব্দ শেখা — মা, বাবা, জল, খাবার…
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

type Tile = { label: string; sub: string; bg: string; go: () => void };

function DaughterHome({ go }: { go: (r: Route) => void }) {
  const progress = useQuery({
    queryKey: ["progress", "daughter"],
    queryFn: () => api.getProgress({ child: "daughter" }),
  });
  const explore = (title: string, items: Item[]): Route => ({ t: "explore", child: "daughter", title, items });
  const tiles: Tile[] = [
    { label: "ABC", sub: "English Letters", bg: "#FFE3D3", go: () => go(explore("ABC · English Letters", EN_LETTERS)) },
    { label: "স্বরবর্ণ", sub: "অ আ ই ঈ…", bg: "#D9F2EE", go: () => go(explore("স্বরবর্ণ · Bengali Vowels", BN_VOWELS)) },
    { label: "ব্যঞ্জনবর্ণ", sub: "ক খ গ ঘ…", bg: "#FFF0C2", go: () => go(explore("ব্যঞ্জনবর্ণ · Bengali Letters", BN_CONSONANTS)) },
    { label: "সংখ্যা 1-20", sub: "Numbers · ১-২০", bg: "#E4DEFA", go: () => go(explore("সংখ্যা · Numbers 1–20", NUMBERS)) },
    { label: "রং", sub: "Colours", bg: "#FFDCE8", go: () => go(explore("রং · Colours", COLOURS)) },
    { label: "আকার", sub: "Shapes", bg: "#DFF3DC", go: () => go(explore("আকার · Shapes", SHAPES)) },
    { label: "ফল", sub: "Fruits", bg: "#FFE9C9", go: () => go(explore("ফল · Fruits", FRUITS)) },
    { label: "সবজি", sub: "Vegetables", bg: "#D8ECFF", go: () => go(explore("সবজি · Vegetables", VEGETABLES)) },
    { label: "পশু", sub: "Animals", bg: "#FFE3D3", go: () => go(explore("পশু · Animals", ANIMALS)) },
    { label: "পাখি", sub: "Birds", bg: "#D9F2EE", go: () => go(explore("পাখি · Birds", BIRDS)) },
    { label: "আমার শরীর", sub: "Body Parts", bg: "#FFF0C2", go: () => go(explore("আমার শরীর · My Body", BODY_PARTS)) },
    { label: "সপ্তাহের দিন", sub: "Days of the Week", bg: "#E4DEFA", go: () => go(explore("সপ্তাহের দিন · Days", DAYS)) },
    { label: "English Words", sub: "সহজ ইংরেজি শব্দ", bg: "#FFDCE8", go: () => go(explore("English Words · সহজ শব্দ", SIMPLE_WORDS)) },
    { label: "ছড়া", sub: "Rhymes", bg: "#DFF3DC", go: () => go({ t: "read", kind: "rhyme" }) },
    { label: "গল্প", sub: "Stories", bg: "#FFE9C9", go: () => go({ t: "read", kind: "story" }) },
    { label: "হাতে লিখি", sub: "Tracing", bg: "#D8ECFF", go: () => go({ t: "trace" }) },
    { label: "খেলা", sub: "Quiz · তারা জেতো!", bg: "#FFC53D", go: () => go({ t: "quiz" }) },
  ];
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-10">
      <header className="sticky top-0 z-10 -mx-4 flex items-center gap-3 bg-[var(--bg)]/95 px-4 pt-safe pb-3">
        <button
          type="button"
          aria-label="ফিরে যাও"
          onClick={() => go({ t: "home" })}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] shadow-md active:scale-95"
        >
          <ArrowLeft size={28} />
        </button>
        <h1 className="flex-1 font-display text-2xl font-bold sm:text-3xl">মেয়ের শেখা 👧</h1>
        <span className="flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-4 py-2 text-lg font-bold shadow-md">
          <Star size={22} className="fill-[#FFC53D] text-[#E8A100]" />
          {progress.data?.totalStars ?? 0}
        </span>
      </header>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {tiles.map((tile) => (
          <button
            key={tile.label}
            type="button"
            onClick={tile.go}
            className="rounded-[26px] px-5 py-6 text-left shadow-md transition active:scale-95"
            style={{ backgroundColor: tile.bg }}
          >
            <span className="block font-display text-3xl font-bold leading-tight text-[#33272A]">{tile.label}</span>
            <span className="mt-1 block text-lg font-semibold text-[#33272A]/60">{tile.sub}</span>
          </button>
        ))}
      </div>
      <p className="mt-6 flex items-center justify-center gap-2 text-center text-lg font-semibold text-[var(--dim)]">
        <BookOpen size={20} /> যেকোনোটায় চাপ দাও, শেখা শুরু! · Tap anything to start
      </p>
    </div>
  );
}

export function App() {
  const [route, setRoute] = useState<Route>({ t: "home" });
  const [sessionPin, setSessionPin] = useState<string | null>(null);
  const [sessionStart] = useState(() => Date.now());
  const [bonusMinutes, setBonusMinutes] = useState(0);
  const settings = useQuery({
    queryKey: ["parent-settings"],
    queryFn: () => api.getParentSettings({}),
  });
  const limit = settings.data?.screenTimeMinutes ?? 0;

  useEffect(() => {
    if (!limit) return;
    const id = setInterval(() => {
      if (route.t === "parent" || route.t === "gate" || route.t === "timeup") return;
      if (Date.now() > sessionStart + (limit + bonusMinutes) * 60000) {
        player.stop();
        setRoute({ t: "timeup" });
      }
    }, 5000);
    return () => clearInterval(id);
  }, [limit, bonusMinutes, sessionStart, route.t]);

  const go = (r: Route) => {
    player.stop();
    setRoute(r);
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] font-body text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      {route.t === "home" && (
        <HomeScreen go={go} onParents={() => go({ t: "gate", after: "parent" })} />
      )}
      {route.t === "daughter" && <DaughterHome go={go} />}
      {route.t === "son" && (
        <Explorer
          child="son"
          title="প্রথম শব্দ · First Words"
          items={SON_WORDS}
          sonMode
          onBack={() => go({ t: "home" })}
        />
      )}
      {route.t === "explore" && (
        <Explorer
          child={route.child}
          title={route.title}
          items={route.items}
          sonMode={route.sonMode}
          onBack={() => go(route.child === "son" ? { t: "home" } : { t: "daughter" })}
        />
      )}
      {route.t === "read" && (
        <Reader
          child="daughter"
          title={route.kind === "rhyme" ? "ছড়া · Rhymes" : "গল্প · Stories"}
          stories={route.kind === "rhyme" ? RHYMES : STORIES}
          onBack={() => go({ t: "daughter" })}
        />
      )}
      {route.t === "trace" && <Tracing onBack={() => go({ t: "daughter" })} />}
      {route.t === "quiz" && <Quiz onBack={() => go({ t: "daughter" })} />}
      {route.t === "gate" && (
        <ParentGate
          pinSet={settings.data?.pinSet ?? false}
          onSuccess={(pin) => {
            setSessionPin(pin);
            go({ t: "parent" });
          }}
          onCancel={() => go(route.after === "timeup" ? { t: "timeup" } : { t: "home" })}
        />
      )}
      {route.t === "parent" && sessionPin && (
        <ParentSection
          pin={sessionPin}
          screenTimeMinutes={limit}
          onExtend={() => {
            setBonusMinutes((b) => b + 15);
          }}
          onBack={() => go({ t: "home" })}
        />
      )}
      {route.t === "timeup" && (
        <div className="mx-auto flex min-h-[92vh] w-full max-w-md flex-col items-center justify-center px-4 text-center">
          <Moon size={90} className="text-[#7C5CBF]" />
          <h1 className="mt-5 font-display text-4xl font-bold">আজকের সময় শেষ! 🌙</h1>
          <p className="mt-3 text-2xl font-semibold text-[var(--dim)]">
            Time is up for now. Rest your eyes!
          </p>
          <button
            type="button"
            onClick={() => go({ t: "gate", after: "timeup" })}
            className="mt-8 inline-flex min-h-14 items-center gap-2 rounded-full bg-[var(--surface)] px-7 text-xl font-bold shadow-md active:scale-95"
          >
            <Lock size={22} /> বাবা-মা · Parents
          </button>
          <p className="mt-6 flex items-center gap-2 text-lg text-[var(--dim)]">
            <Pencil size={18} /> বাবা-মা PIN দিয়ে আরও সময় দিতে পারবেন
          </p>
        </div>
      )}
    </div>
  );
}
