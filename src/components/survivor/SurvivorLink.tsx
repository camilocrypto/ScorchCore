"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  readSurvivorRequest,
  SURVIVOR_ORIGIN,
  SURVIVOR_URL,
  type SurvivorSession,
} from "@/lib/survivor/session";
import styles from "./SurvivorLink.module.css";
import { SurvivorPicker } from "./SurvivorPicker";

export function SurvivorLink() {
  const game = useRef<Window | null>(null);
  const [session, setSession] = useState<SurvivorSession | null>(null);

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        game.current &&
        event.source === game.current &&
        event.origin === SURVIVOR_ORIGIN &&
        event.data?.type === "survivor.hello.v1"
      ) {
        game.current.postMessage({ type: "survivor.host.v1" }, SURVIVOR_ORIGIN);
        return;
      }
      const request = readSurvivorRequest(event, game.current);
      if (request) setSession(request);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  return (
    <>
      <a
        href={SURVIVOR_URL}
        aria-label="Play ScorchCore Survivor"
        className={styles.link}
        onClick={(event) => {
          if (
            event.button ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          )
            return;
          const opened = window.open(SURVIVOR_URL, "_blank");
          if (opened) {
            event.preventDefault();
            game.current = opened;
            setSession(null);
          }
        }}
      >
        <Image
          src="/images/scorchcore-survivor.webp"
          alt=""
          width={640}
          height={320}
          sizes="(max-width: 480px) 88px, 104px"
          className={styles.logo}
        />
        <Play aria-hidden="true" className={styles.play} fill="currentColor" />
      </a>
      {session && (
        <SurvivorPicker
          key={session.nonce}
          session={session}
          onClose={() => setSession(null)}
        />
      )}
    </>
  );
}
