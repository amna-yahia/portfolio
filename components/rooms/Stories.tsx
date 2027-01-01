"use client";

import { Fragment, type KeyboardEvent, useEffect, useRef, useState } from "react";
import Print from "@/components/gallery/Print";
import { rise } from "@/components/gallery/rise";
import { type PrintName, stories, storiesHint } from "@/data/about";
import type { DrawingName } from "@/data/drawings";
import { vars } from "@/lib/css";
import { onRoomEvent } from "@/lib/stage/room-events";
import { idle } from "@/lib/stage/time";
import { cutSwatch, fetchCloth } from "@/lib/swatch";
import styles from "./AboutRoom.module.css";

/** The page you see when you walk in, and again the next time you do. */
const FIRST = stories[0].print;

/** What part of each print is on its button: how large, and from where. */
const BUTTONS: Record<PrintName, { print: DrawingName; zoom: string; left: string; top: string }> = {
  leopard: { print: "leopard-skin", zoom: "420%", left: "-110%", top: "-60%" },
  snake: { print: "scales", zoom: "300%", left: "-70%", top: "-40%" },
  zebra: { print: "zebra", zoom: "330%", left: "-20%", top: "-215%" },
};

/** Snake and zebra lie under the page. The leopard needs no swatch: it's the wall. */
const SWATCHES = [
  { name: "snake", print: "scales", repeat: 340, lie: "-2.4deg" },
  { name: "zebra", print: "zebra", repeat: 520, lie: "-1.9deg" },
] as const;

/** One page of paper with three covered buttons. Each one tells something else. */
export default function Stories() {
  const [chosen, setChosen] = useState<PrintName>(FIRST);
  /** The swatch that has come out. It follows once it's cut. */
  const [worn, setWorn] = useState<PrintName>(FIRST);
  const latest = useRef<PrintName>(FIRST);
  const page = useRef<HTMLDivElement>(null);
  const swatches = useRef(new Map<PrintName, HTMLCanvasElement>());
  const buttons = useRef(new Map<PrintName, HTMLButtonElement>());

  useEffect(() => {
    const over = new AbortController();

    function fetchAhead() {
      for (const { print, repeat } of SWATCHES) void fetchCloth(print, repeat);
    }
    async function cutAhead() {
      for (const { name, print, repeat } of SWATCHES) {
        if (over.signal.aborted) return;
        await cutSwatch(swatches.current.get(name)!, print, repeat);
        await idle();
      }
    }
    function startOver() {
      latest.current = FIRST;
      setChosen(FIRST);
      setWorn(FIRST);
    }

    onRoomEvent(page.current!, "room:entered", fetchAhead, over.signal);
    onRoomEvent(page.current!, "room:ready", cutAhead, over.signal);
    onRoomEvent(page.current!, "room:left", startOver, over.signal);
    return () => over.abort();
  }, []);

  async function choose(name: PrintName) {
    latest.current = name;
    setChosen(name);
    const swatch = SWATCHES.find((one) => one.name === name);
    if (swatch) {
      const canvas = swatches.current.get(name)!;
      await cutSwatch(canvas, swatch.print, swatch.repeat);
    }
    if (latest.current === name) setWorn(name);
  }

  function moveAlong(event: KeyboardEvent, index: number) {
    const last = stories.length - 1;
    const targets: Record<string, number> = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowRight: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const { print } = stories[target];
    buttons.current.get(print)?.focus();
    void choose(print);
  }

  return (
    <div className={styles.stories} data-story={chosen} ref={page}>
      <div className={styles.swatches} aria-hidden="true">
        {SWATCHES.map(({ name, lie }) => (
          <canvas
            key={name}
            ref={(canvas) => {
              if (canvas) swatches.current.set(name, canvas);
            }}
            className={styles.swatch}
            data-worn={worn === name || undefined}
            style={vars({ "--lie": lie })}
          />
        ))}
      </div>

      <div
        className={styles.page}
        role="group"
        aria-labelledby="about-title"
        data-part="start"
        tabIndex={-1}
      >
        <div
          className={styles.placket}
          role="tablist"
          aria-label="Three short stories"
          aria-orientation="vertical"
        >
          {stories.map(({ print, label }, index) => {
            const button = BUTTONS[print];
            const isChosen = print === chosen;
            return (
              <button
                key={print}
                ref={(element) => {
                  if (element) buttons.current.set(print, element);
                }}
                type="button"
                role="tab"
                id={`about-tab-${print}`}
                aria-controls={`about-${print}`}
                aria-selected={isChosen}
                tabIndex={isChosen ? 0 : -1}
                onClick={() => choose(print)}
                onKeyDown={(event) => moveAlong(event, index)}
              >
                <i
                  style={vars({
                    "--zoom": button.zoom,
                    "--left": button.left,
                    "--top": button.top,
                  })}
                >
                  <Print name={button.print} className={styles.print} />
                </i>
                <span className="visually-hidden">{label}</span>
              </button>
            );
          })}
        </div>

        <div className={styles.words}>
          <p className={styles.hint} {...rise()}>
            {storiesHint}
          </p>
          {stories.map(({ print, heading, text }) => {
            const isFirst = print === FIRST;
            const Heading = isFirst ? "h1" : "h2";
            return (
              <div
                key={print}
                className={styles.story}
                role="tabpanel"
                id={`about-${print}`}
                aria-labelledby={`about-tab-${print}`}
                hidden={print !== chosen}
              >
                <Heading id={isFirst ? "about-title" : undefined}>
                  {heading.map((line, i) => (
                    <Fragment key={line}>
                      {i > 0 && <br />}
                      {line}
                    </Fragment>
                  ))}
                </Heading>
                <p>{text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
