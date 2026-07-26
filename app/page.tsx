"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type Phase = "welcome" | "playing" | "receipt" | "finished";

type Find = {
  id: string;
  name: string;
  icon: string;
  category: string;
  price: number;
  value: number;
  condition: 1 | 2 | 3;
  tags: string[];
  color: string;
  story: string;
};

type Brief = {
  client: string;
  title: string;
  note: string;
  targets: string[];
  budget: number;
  seconds: number;
  accent: string;
};

type RoundResult = {
  matched: string[];
  savings: number;
  rescuedValue: number;
  conditionPoints: number;
  speedPoints: number;
  completionPoints: number;
  perfectPoints: number;
  total: number;
};

const FINDS: Find[] = [
  { id: "mushroom-lamp", name: "Mushroom Lamp", icon: "🍄", category: "Lighting", price: 9, value: 29, condition: 3, tags: ["Lighting", "Cozy", "Statement", "Vintage"], color: "#f05a3d", story: "Working pull chain. Very 1974." },
  { id: "amber-lamp", name: "Amber Table Lamp", icon: "💡", category: "Lighting", price: 12, value: 31, condition: 2, tags: ["Lighting", "Warm", "Vintage"], color: "#dfa229", story: "A tiny scuff, a very big glow." },
  { id: "brass-sconce", name: "Brass Wall Sconce", icon: "🌙", category: "Lighting", price: 15, value: 42, condition: 3, tags: ["Lighting", "Sparkle", "Statement"], color: "#c99a35", story: "Still has the maker's stamp." },
  { id: "quilt", name: "Patchwork Quilt", icon: "🧶", category: "Textile", price: 11, value: 36, condition: 2, tags: ["Textile", "Cozy", "Colorful", "Handmade"], color: "#467d5b", story: "Hand-stitched and soft as a story." },
  { id: "velvet-pillow", name: "Velvet Pillow Pair", icon: "🛋️", category: "Textile", price: 8, value: 24, condition: 3, tags: ["Textile", "Cozy", "Warm"], color: "#a64b65", story: "No stains. Excellent squish." },
  { id: "woven-runner", name: "Woven Table Runner", icon: "🪢", category: "Textile", price: 6, value: 16, condition: 2, tags: ["Textile", "Host", "Handmade"], color: "#d77934", story: "A little faded in the charming way." },
  { id: "botanical-print", name: "Botanical Print", icon: "🌿", category: "Art", price: 7, value: 22, condition: 3, tags: ["Art", "Cozy", "Nature", "Vintage"], color: "#6d8a4c", story: "Signed in pencil beneath the mat." },
  { id: "abstract-canvas", name: "Tiny Abstract Canvas", icon: "🎨", category: "Art", price: 10, value: 28, condition: 2, tags: ["Art", "Colorful", "Statement"], color: "#3f6f8a", story: "Original paint, wonderfully odd." },
  { id: "mirror", name: "Sunburst Mirror", icon: "☀️", category: "Decor", price: 14, value: 44, condition: 2, tags: ["Art", "Sparkle", "Statement", "Vintage"], color: "#d59b2f", story: "One ray is bent. Nobody will notice." },
  { id: "bookends", name: "Marble Bookends", icon: "📚", category: "Books", price: 10, value: 32, condition: 3, tags: ["Books", "Cozy", "Sparkle"], color: "#86755d", story: "Heavy, handsome, and matching." },
  { id: "poetry-stack", name: "Poetry Book Stack", icon: "📖", category: "Books", price: 5, value: 18, condition: 2, tags: ["Books", "Cozy", "Vintage"], color: "#8d493f", story: "Three old favorites, notes included." },
  { id: "magazine-rack", name: "Rattan Magazine Rack", icon: "🧺", category: "Books", price: 8, value: 27, condition: 2, tags: ["Books", "Storage", "Warm", "Vintage"], color: "#b97a3c", story: "Sturdy weave and a sunny patina." },
  { id: "record-player", name: "Portable Record Player", icon: "🎵", category: "Music", price: 18, value: 58, condition: 2, tags: ["Music", "Statement", "Vintage"], color: "#497278", story: "Spins true after a gentle warm-up." },
  { id: "jazz-records", name: "Jazz Record Crate", icon: "💿", category: "Music", price: 13, value: 46, condition: 2, tags: ["Music", "Warm", "Vintage"], color: "#6c4f7d", story: "Twelve records; only one polka surprise." },
  { id: "tambourine", name: "Painted Tambourine", icon: "🪇", category: "Music", price: 6, value: 19, condition: 3, tags: ["Music", "Colorful", "Handmade"], color: "#d5573f", story: "Bright ribbons, excellent jingle." },
  { id: "punch-bowl", name: "Pressed-Glass Bowl", icon: "🥣", category: "Serveware", price: 9, value: 30, condition: 3, tags: ["Serveware", "Sparkle", "Host", "Vintage"], color: "#5d9b8b", story: "Every cup is miraculously present." },
  { id: "cocktail-glasses", name: "Cocktail Glass Set", icon: "🍸", category: "Serveware", price: 12, value: 38, condition: 2, tags: ["Serveware", "Sparkle", "Host"], color: "#3d7d72", story: "Six glasses and no chips." },
  { id: "teapot", name: "Strawberry Teapot", icon: "🫖", category: "Serveware", price: 7, value: 25, condition: 3, tags: ["Serveware", "Colorful", "Host"], color: "#db4d42", story: "Unapologetically cheerful." },
  { id: "cake-stand", name: "Milk-Glass Cake Stand", icon: "🍰", category: "Serveware", price: 11, value: 37, condition: 3, tags: ["Serveware", "Sparkle", "Host", "Vintage"], color: "#a5a787", story: "Makes any cookie look important." },
  { id: "vase", name: "Orange Floor Vase", icon: "🏺", category: "Decor", price: 13, value: 35, condition: 2, tags: ["Statement", "Colorful", "Warm", "Vintage"], color: "#e16a32", story: "Tall, loud, and gloriously orange." },
  { id: "owl", name: "Brass Owl", icon: "🦉", category: "Decor", price: 8, value: 33, condition: 3, tags: ["Statement", "Sparkle", "Vintage"], color: "#947128", story: "Tiny sculpture, surprisingly collectible." },
  { id: "candles", name: "Twisty Candle Pair", icon: "🕯️", category: "Decor", price: 5, value: 17, condition: 3, tags: ["Warm", "Colorful", "Host"], color: "#c95761", story: "Never lit. Always dramatic." },
  { id: "planter", name: "Cat-Shaped Planter", icon: "🐈", category: "Decor", price: 6, value: 21, condition: 2, tags: ["Nature", "Colorful", "Statement"], color: "#61865e", story: "Missing a whisker, gaining character." },
  { id: "toolbox", name: "Red Metal Toolbox", icon: "🧰", category: "Utility", price: 10, value: 26, condition: 2, tags: ["Storage", "Vintage", "Colorful"], color: "#ba4634", story: "Closes cleanly and still smells like cedar." },
  { id: "basket", name: "Market Basket", icon: "🧺", category: "Utility", price: 7, value: 20, condition: 3, tags: ["Storage", "Handmade", "Warm"], color: "#b77837", story: "Strong handles, neat repair." },
  { id: "coat-rack", name: "Bentwood Coat Rack", icon: "🪵", category: "Furniture", price: 16, value: 49, condition: 2, tags: ["Storage", "Statement", "Warm", "Vintage"], color: "#76482f", story: "A little wobble with an easy fix." },
  { id: "side-table", name: "Danish Side Table", icon: "🪑", category: "Furniture", price: 17, value: 62, condition: 3, tags: ["Warm", "Statement", "Vintage"], color: "#9b6239", story: "Solid teak hiding under old polish." },
  { id: "stool", name: "Painted Step Stool", icon: "🪜", category: "Furniture", price: 9, value: 23, condition: 2, tags: ["Colorful", "Handmade", "Storage"], color: "#387f7b", story: "One coat away from perfection." },
  { id: "camera", name: "Pocket Film Camera", icon: "📷", category: "Curio", price: 14, value: 52, condition: 2, tags: ["Vintage", "Statement", "Art"], color: "#4b5150", story: "The shutter clicks. That's promising." },
  { id: "globe", name: "Desktop Globe", icon: "🌎", category: "Curio", price: 8, value: 26, condition: 2, tags: ["Books", "Colorful", "Vintage"], color: "#3c7781", story: "Features at least three vanished borders." },
];

const BRIEFS: Brief[] = [
  { client: "Mina, the daydreamer", title: "A softer reading nook", note: "Three finds. Something to read, something to glow, and something that says curl up.", targets: ["Books", "Lighting", "Cozy"], budget: 28, seconds: 38, accent: "#e35e3d" },
  { client: "Jo, the serial host", title: "Dinner with a little dazzle", note: "Set the table for six without making it look like everything came from the same box.", targets: ["Serveware", "Sparkle", "Host"], budget: 34, seconds: 34, accent: "#397b70" },
  { client: "Devin, the crate digger", title: "A living room that swings", note: "Bring the music, bring the warmth, and please find one conversation starter.", targets: ["Music", "Warm", "Statement"], budget: 42, seconds: 31, accent: "#7a4f77" },
  { client: "Mae, first-apartment hero", title: "The one-room wonder", note: "Make a blank room feel collected—not cluttered—with practical charm and real personality.", targets: ["Storage", "Colorful", "Handmade"], budget: 36, seconds: 28, accent: "#bc6c35" },
];

const money = (value: number) => `$${value}`;

function seededShuffle<T>(items: T[], seed: number) {
  const result = [...items];
  let state = seed || 1;
  const random = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function buildDeck(brief: Brief, seed: number) {
  const guaranteed: Find[] = [];
  brief.targets.forEach((target, index) => {
    const match = seededShuffle(
      FINDS.filter((find) => find.tags.includes(target) && !guaranteed.some((saved) => saved.id === find.id)),
      seed + index * 97,
    )[0];
    if (match) guaranteed.push(match);
  });
  const rest = seededShuffle(
    FINDS.filter((find) => !guaranteed.some((saved) => saved.id === find.id)),
    seed + 701,
  );
  return seededShuffle([...guaranteed, ...rest.slice(0, 15 - guaranteed.length)], seed + 1409);
}

function scoreRound(brief: Brief, tote: Find[], budgetLeft: number, timeLeft: number): RoundResult {
  const matched = brief.targets.filter((target) => tote.some((find) => find.tags.includes(target)));
  const rescuedValue = tote.reduce((sum, find) => sum + Math.max(0, find.value - find.price), 0);
  const conditionPoints = tote.reduce((sum, find) => sum + find.condition * 35, 0);
  const speedPoints = timeLeft * 5;
  const completionPoints = tote.length === 3 ? 200 : 0;
  const perfectPoints = matched.length === brief.targets.length && tote.length === 3 ? 350 : 0;
  const total =
    matched.length * 350 +
    budgetLeft * 9 +
    rescuedValue * 12 +
    conditionPoints +
    speedPoints +
    completionPoints +
    perfectPoints;
  return { matched, savings: budgetLeft * 9, rescuedValue: rescuedValue * 12, conditionPoints, speedPoints, completionPoints, perfectPoints, total };
}

function conditionLabel(condition: Find["condition"]) {
  return condition === 3 ? "Like new" : condition === 2 ? "Good patina" : "Project";
}

export default function ThriftyThereseGPT() {
  const [phase, setPhase] = useState<Phase>("welcome");
  const [roundIndex, setRoundIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [budget, setBudget] = useState(BRIEFS[0].budget);
  const [timeLeft, setTimeLeft] = useState(BRIEFS[0].seconds);
  const [shelf, setShelf] = useState<Find[]>([]);
  const [queue, setQueue] = useState<Find[]>([]);
  const [tote, setTote] = useState<Find[]>([]);
  const [inspected, setInspected] = useState<string[]>([]);
  const [message, setMessage] = useState("Saturday doors open at nine.");
  const [result, setResult] = useState<RoundResult | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [runSeed, setRunSeed] = useState(1);
  const audioRef = useRef<AudioContext | null>(null);

  const brief = BRIEFS[roundIndex];

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const saved = window.localStorage.getItem("thrifty-therese-gpt-best");
      if (saved) setBestScore(Number(saved) || 0);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const playTone = useCallback(
    (frequency: number, duration = 0.09, type: OscillatorType = "sine") => {
      if (!soundOn) return;
      try {
        const AudioContextClass = window.AudioContext;
        const context = audioRef.current ?? new AudioContextClass();
        audioRef.current = context;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, context.currentTime);
        gain.gain.setValueAtTime(0.08, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + duration);
      } catch {
        // Sound is an optional flourish; gameplay never depends on it.
      }
    },
    [soundOn],
  );

  const startRound = useCallback((index: number, seed: number) => {
    const nextBrief = BRIEFS[index];
    const deck = buildDeck(nextBrief, seed + index * 811);
    setRoundIndex(index);
    setBudget(nextBrief.budget);
    setTimeLeft(nextBrief.seconds);
    setTote([]);
    setInspected([]);
    setShelf(deck.slice(0, 6));
    setQueue(deck.slice(6));
    setMessage(`${nextBrief.client}'s list is pinned by the register.`);
    setResult(null);
    setPhase("playing");
  }, []);

  const startGame = () => {
    const seed = Date.now() % 2147483647;
    setRunSeed(seed);
    setScore(0);
    playTone(392, 0.12, "triangle");
    startRound(0, seed);
  };

  const replaceShelfItem = useCallback((index: number) => {
    setQueue((currentQueue) => {
      const [next, ...rest] = currentQueue;
      setShelf((currentShelf) => {
        const nextShelf = [...currentShelf];
        if (next) nextShelf[index] = next;
        else nextShelf.splice(index, 1);
        return nextShelf;
      });
      return rest;
    });
  }, []);

  const buyFind = useCallback(
    (find: Find, index: number) => {
      if (phase !== "playing") return;
      if (tote.length >= 3) {
        setMessage("The tote is full—ring it up!");
        playTone(155, 0.12, "square");
        return;
      }
      if (find.price > budget) {
        setMessage(`${find.name} is a beauty, but not on today's budget.`);
        playTone(155, 0.12, "square");
        return;
      }
      setTote((current) => [...current, find]);
      setBudget((current) => current - find.price);
      setMessage(`${find.name} is in the tote. Nice eye!`);
      playTone(520 + tote.length * 110, 0.12, "triangle");
      replaceShelfItem(index);
    },
    [budget, phase, playTone, replaceShelfItem, tote.length],
  );

  const passFind = useCallback(
    (find: Find, index: number) => {
      if (phase !== "playing") return;
      setMessage(`Passed on ${find.name}. The rack keeps moving.`);
      playTone(260, 0.06, "sine");
      replaceShelfItem(index);
    },
    [phase, playTone, replaceShelfItem],
  );

  const inspectFind = useCallback(
    (find: Find) => {
      if (phase !== "playing" || inspected.includes(find.id)) return;
      setInspected((current) => [...current, find.id]);
      setTimeLeft((current) => Math.max(1, current - 2));
      setMessage(`${find.story} Appraisal took 2 seconds.`);
      playTone(680, 0.08, "sine");
    },
    [inspected, phase, playTone],
  );

  const finishRound = useCallback(() => {
    if (phase !== "playing") return;
    const finalResult = scoreRound(brief, tote, budget, timeLeft);
    setResult(finalResult);
    setScore((current) => current + finalResult.total);
    setPhase("receipt");
    if (finalResult.perfectPoints) {
      playTone(784, 0.16, "triangle");
      window.setTimeout(() => playTone(988, 0.18, "triangle"), 120);
    } else {
      playTone(440, 0.12, "triangle");
    }
  }, [brief, budget, phase, playTone, timeLeft, tote]);

  useEffect(() => {
    if (phase !== "playing") return;
    const timer = window.setInterval(() => {
      setTimeLeft((current) => Math.max(0, current - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== "playing" || timeLeft !== 0) return;
    const timeout = window.setTimeout(finishRound, 0);
    return () => window.clearTimeout(timeout);
  }, [finishRound, phase, timeLeft]);

  useEffect(() => {
    if (phase !== "playing") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "m") {
        setSoundOn((current) => !current);
        return;
      }
      if (event.key.toLowerCase() === "r" && tote.length > 0) {
        finishRound();
        return;
      }
      const number = Number(event.key);
      if (number >= 1 && number <= shelf.length) {
        const find = shelf[number - 1];
        buyFind(find, number - 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [buyFind, finishRound, phase, shelf, tote.length]);

  const nextRound = () => {
    if (roundIndex < BRIEFS.length - 1) {
      playTone(523, 0.1, "triangle");
      startRound(roundIndex + 1, runSeed);
      return;
    }
    const finalScore = score;
    if (finalScore > bestScore) {
      setBestScore(finalScore);
      window.localStorage.setItem("thrifty-therese-gpt-best", String(finalScore));
    }
    setPhase("finished");
    playTone(659, 0.18, "triangle");
  };

  const matchedTargets = useMemo(
    () => brief.targets.filter((target) => tote.some((find) => find.tags.includes(target))),
    [brief.targets, tote],
  );

  const rank =
    score >= 12500 ? ["Neighborhood Legend", "Every find had a future."] :
    score >= 9800 ? ["Bargain Virtuoso", "Sharp eye, soft spot, tiny receipt."] :
    score >= 7200 ? ["Rack Whisperer", "You can smell a good tag from two aisles away."] :
    ["Promising Picker", "The best hauls begin with one lucky lamp."];

  return (
    <main className="game-page">
      <div className="paper-grain" aria-hidden="true" />

      <header className="site-header">
        <button className="brand" onClick={() => phase !== "playing" && setPhase("welcome")} aria-label="Thrifty Therese_GPT home">
          <span className="brand-mark">TT</span>
          <span>Thrifty Therese_GPT</span>
        </button>
        <div className="header-actions">
          {phase !== "welcome" && <span className="best-chip">Best {bestScore.toLocaleString()}</span>}
          <button
            className="round-icon-button"
            onClick={() => setSoundOn((current) => !current)}
            aria-label={soundOn ? "Mute sound" : "Turn sound on"}
            title="Keyboard: M"
          >
            {soundOn ? "Sound on" : "Sound off"}
          </button>
        </div>
      </header>

      {phase === "welcome" && (
        <section className="welcome-screen">
          <div className="shop-window">
            <div className="awning" aria-hidden="true">
              {Array.from({ length: 9 }, (_, index) => <span key={index} />)}
            </div>
            <div className="window-copy">
              <p className="eyebrow">A Saturday salvage sprint</p>
              <h1>Big style.<br /><em>Tiny receipt.</em></h1>
              <p className="intro">
                Help Therese turn overlooked odds and ends into four pitch-perfect hauls.
                Match each client&apos;s wish list, stay under budget, and spot the treasures before closing time.
              </p>
              <button className="primary-button large" onClick={startGame}>
                Open the shop <span aria-hidden="true">→</span>
              </button>
              <p className="microcopy">About 3 minutes · Mouse, touch, or keys 1–6</p>
            </div>
            <div className="window-display" aria-label="A cheerful thrift shop window">
              <div className="sunburst" aria-hidden="true" />
              <div className="therese-card">
                <span className="portrait">T</span>
                <span className="nameplate">THER·ESE</span>
                <p>Champion of the second chance.</p>
              </div>
              <div className="display-shelf">
                <span className="display-item lamp">🍄</span>
                <span className="display-item vase">🏺</span>
                <span className="display-item record">💿</span>
              </div>
              <div className="price-burst">EVERYTHING<br /><strong>DESERVES<br />A SECOND LOOK</strong></div>
            </div>
          </div>

          <div className="how-strip" aria-label="How to play">
            <div><span>1</span><strong>Read the brief</strong><p>Match all three wish-list traits.</p></div>
            <div><span>2</span><strong>Work the rack</strong><p>Snag, pass, or spend 2 seconds to appraise.</p></div>
            <div><span>3</span><strong>Fill your tote</strong><p>Ring up three finds before the bell.</p></div>
          </div>
        </section>
      )}

      {phase === "playing" && (
        <section className="play-screen" style={{ "--round-accent": brief.accent } as React.CSSProperties}>
          <div className="hud">
            <div className="round-label">
              <span>Client {roundIndex + 1} of {BRIEFS.length}</span>
              <strong>{brief.client}</strong>
            </div>
            <div className="hud-stat"><span>Score</span><strong>{score.toLocaleString()}</strong></div>
            <div className="hud-stat budget-stat"><span>Budget</span><strong>{money(budget)}</strong></div>
            <div className={`hud-stat timer-stat ${timeLeft <= 8 ? "urgent" : ""}`}><span>Closing bell</span><strong>0:{String(timeLeft).padStart(2, "0")}</strong></div>
          </div>

          <div className="play-layout">
            <aside className="brief-card">
              <span className="paperclip" aria-hidden="true">⌇</span>
              <p className="eyebrow">Today&apos;s brief</p>
              <h2>{brief.title}</h2>
              <p>{brief.note}</p>
              <div className="target-list">
                {brief.targets.map((target) => (
                  <span key={target} className={matchedTargets.includes(target) ? "matched" : ""}>
                    <i aria-hidden="true">{matchedTargets.includes(target) ? "✓" : "○"}</i>{target}
                  </span>
                ))}
              </div>
              <div className="hint-note">Tip: One brilliant find can match more than one trait.</div>
            </aside>

            <div className="rack-area">
              <div className="rack-heading">
                <div>
                  <p className="eyebrow">Fresh on the rack</p>
                  <h2>Look lively—good things go fast.</h2>
                </div>
                <span className="queue-count">{queue.length} more finds</span>
              </div>

              <div className="find-grid">
                {shelf.map((find, index) => {
                  const isInspected = inspected.includes(find.id);
                  const affordable = find.price <= budget && tote.length < 3;
                  return (
                    <article className="find-card" key={find.id} style={{ "--find-color": find.color } as React.CSSProperties}>
                      <div className="shortcut" aria-hidden="true">{index + 1}</div>
                      <div className="find-visual"><span>{find.icon}</span></div>
                      <div className="find-copy">
                        <span className="category">{find.category}</span>
                        <h3>{find.name}</h3>
                        <div className="tag-row">
                          {find.tags.slice(0, isInspected ? 3 : 1).map((tag) => <span key={tag}>{tag}</span>)}
                          {!isInspected && <span className="mystery">+ ?</span>}
                        </div>
                      </div>
                      <div className="price-tag"><small>as marked</small><strong>{money(find.price)}</strong></div>
                      {isInspected && (
                        <div className="appraisal">
                          <strong>Worth about {money(find.value)}</strong>
                          <span>{conditionLabel(find.condition)}</span>
                          <p>{find.story}</p>
                        </div>
                      )}
                      <div className="card-actions">
                        <button onClick={() => inspectFind(find)} disabled={isInspected} aria-label={`Appraise ${find.name}`}>
                          {isInspected ? "Appraised" : "Appraise · −2s"}
                        </button>
                        <button className="snag-button" onClick={() => buyFind(find, index)} disabled={!affordable} aria-label={`Snag ${find.name} for ${money(find.price)}`}>
                          {affordable ? "Snag it" : tote.length >= 3 ? "Tote full" : "Too dear"}
                        </button>
                        <button className="pass-button" onClick={() => passFind(find, index)} aria-label={`Pass on ${find.name}`}>Pass</button>
                      </div>
                    </article>
                  );
                })}
                {shelf.length === 0 && <div className="empty-rack">The rack is bare. Ring up what you found!</div>}
              </div>
            </div>
          </div>

          <div className="tote-bar">
            <div className="tote-title">
              <span aria-hidden="true">👜</span>
              <div><small>Therese&apos;s tote</small><strong>{tote.length}/3 finds</strong></div>
            </div>
            <div className="tote-slots">
              {Array.from({ length: 3 }, (_, index) => {
                const find = tote[index];
                return <div className={find ? "tote-slot filled" : "tote-slot"} key={index}>
                  {find ? <><span>{find.icon}</span><div><strong>{find.name}</strong><small>{money(find.price)}</small></div></> : <span>{index + 1}</span>}
                </div>;
              })}
            </div>
            <div className="message" aria-live="polite">{message}</div>
            <button className="primary-button checkout-button" onClick={finishRound} disabled={tote.length === 0}>
              Ring it up <span>R</span>
            </button>
          </div>
        </section>
      )}

      {phase === "receipt" && result && (
        <section className="receipt-screen">
          {result.perfectPoints > 0 && <div className="confetti" aria-hidden="true">{Array.from({ length: 18 }, (_, index) => <i key={index} />)}</div>}
          <div className="receipt-panel">
            <div className="receipt-shop">THRIFTY THERESE_GPT</div>
            <p className="receipt-sub">SECOND CHANCES · FIRST-RATE FINDS</p>
            <div className="receipt-dots" />
            <p className="eyebrow">Client {roundIndex + 1} complete</p>
            <h2>{result.perfectPoints ? "That haul has a point of view." : tote.length === 3 ? "A very respectable tote." : "The bell beat you to it."}</h2>

            <div className="receipt-items">
              {tote.map((find) => <div key={find.id}><span>{find.icon} {find.name}</span><strong>{money(find.price)}</strong></div>)}
              {tote.length === 0 && <div><span>No finds made it to the register</span><strong>$0</strong></div>}
            </div>

            <div className="receipt-dots" />
            <div className="score-lines">
              <div><span>Brief matches <small>{result.matched.length}/3</small></span><strong>+{(result.matched.length * 350).toLocaleString()}</strong></div>
              <div><span>Budget bonus</span><strong>+{result.savings.toLocaleString()}</strong></div>
              <div><span>Rescued value</span><strong>+{result.rescuedValue.toLocaleString()}</strong></div>
              <div><span>Condition &amp; timing</span><strong>+{(result.conditionPoints + result.speedPoints).toLocaleString()}</strong></div>
              {result.completionPoints > 0 && <div><span>Full-tote bonus</span><strong>+{result.completionPoints}</strong></div>}
              {result.perfectPoints > 0 && <div className="perfect-line"><span>Therese&apos;s three-for-three</span><strong>+{result.perfectPoints}</strong></div>}
            </div>

            <div className="round-total"><span>Round total</span><strong>{result.total.toLocaleString()}</strong></div>
            <button className="primary-button large" onClick={nextRound}>
              {roundIndex < BRIEFS.length - 1 ? "Next client" : "Close the shop"} <span aria-hidden="true">→</span>
            </button>
          </div>
          <div className="receipt-side">
            <span className="round-stamp">{result.matched.length}/3<br /><small>brief match</small></span>
            <p><strong>Therese says:</strong> “A bargain isn&apos;t a bargain unless it belongs in the story.”</p>
          </div>
        </section>
      )}

      {phase === "finished" && (
        <section className="finished-screen">
          <div className="final-card">
            <p className="eyebrow">The shutters are down</p>
            <h1>{rank[0]}</h1>
            <p className="rank-copy">{rank[1]}</p>
            <div className="final-score">
              <span>Saturday score</span>
              <strong>{score.toLocaleString()}</strong>
              {score >= bestScore && score > 0 && <small>New shop record!</small>}
            </div>
            <div className="impact-row">
              <div><strong>4</strong><span>happy neighbors</span></div>
              <div><strong>{bestScore.toLocaleString()}</strong><span>personal best</span></div>
              <div><strong>∞</strong><span>second chances</span></div>
            </div>
            <button className="primary-button large" onClick={startGame}>Play another Saturday <span aria-hidden="true">↻</span></button>
            <button className="text-button" onClick={() => setPhase("welcome")}>Back to the shop window</button>
          </div>
          <div className="final-poster" aria-hidden="true">
            <span>SHOP<br />SMALL</span>
            <strong>FIND<br />BIG</strong>
            <i>♻</i>
          </div>
        </section>
      )}

      <footer className="site-footer">
        <span>Thrifty Therese_GPT</span>
        <span>Made for quick eyes &amp; kind wallets.</span>
      </footer>
    </main>
  );
}
