"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

const CLEAN_AT = 0.62;

/**
 * A dusty painting the visitor wipes clean. Sideways strokes wipe; vertical
 * swipes still scroll the page on a phone. The button does the same job for
 * keyboards and anyone who would rather not drag.
 */
export default function DustyPainting() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [clean, setClean] = useState(false);

  const addDust = useCallback(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = width;
    canvas.height = height;
    context.fillStyle = "rgba(190,184,172,0.74)";
    context.fillRect(0, 0, width, height);
    for (let index = 0; index < (width * height) / 90; index += 1) {
      const shade = 150 + Math.random() * 90;
      context.fillStyle = `rgba(${shade},${shade - 6},${shade - 18},${0.15 + Math.random() * 0.4})`;
      context.fillRect(Math.random() * width, Math.random() * height, 1 + Math.random() * 1.6, 1 + Math.random() * 1.6);
    }
  }, []);

  const wipe = useCallback((from: { x: number; y: number }, to: { x: number; y: number }) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.globalCompositeOperation = "destination-out";
    context.lineCap = "round";
    // Wide and faint, then narrow and full, so a stroke has a soft edge.
    for (const [scale, alpha] of [[0.24, 0.35], [0.17, 1]]) {
      context.lineWidth = canvas.width * scale;
      context.strokeStyle = `rgba(0,0,0,${alpha})`;
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.lineTo(to.x + 0.1, to.y);
      context.stroke();
    }
    context.globalCompositeOperation = "source-over";
  }, []);

  useEffect(() => {
    addDust();
    // One stroke is already wiped, which shows both the dust and what to do.
    const canvas = canvasRef.current;
    if (canvas) wipe({ x: canvas.width * 0.12, y: canvas.height * 0.36 }, { x: canvas.width * 0.72, y: canvas.height * 0.3 });
  }, [addDust, wipe]);

  const point = (event: React.PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const checkProgress = () => {
    last.current = null;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let wiped = 0;
    let seen = 0;
    for (let index = 3; index < data.length; index += 4 * 97) {
      seen += 1;
      if (data[index] < 40) wiped += 1;
    }
    if (wiped / seen > CLEAN_AT) setClean(true);
  };

  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] bg-[#c9c3b6] shadow-[0_30px_60px_-22px_rgba(16,38,54,0.65)] max-sm:aspect-square">
        <Image
          src="/custom-order/stage-finished.webp"
          alt="Painting of a garden path with autumn trees and white flowers"
          fill
          priority
          sizes="(max-width: 1023px) 92vw, 460px"
          className="object-cover"
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            last.current = point(event);
            wipe(last.current, last.current);
          }}
          onPointerMove={(event) => {
            if (!last.current) return;
            const next = point(event);
            wipe(last.current, next);
            last.current = next;
          }}
          onPointerUp={checkProgress}
          onPointerCancel={checkProgress}
          className={`absolute inset-0 h-full w-full cursor-grab touch-pan-y transition-opacity duration-700 active:cursor-grabbing ${clean ? "pointer-events-none opacity-0" : ""}`}
        />
      </div>
      <div className="mt-4 flex min-h-[48px] items-center justify-between gap-4">
        <p aria-live="polite" className="text-[16px] font-medium leading-snug">
          {clean ? "That's all it takes, about once a month." : "Go on, wipe the dust off."}
        </p>
        <button
          type="button"
          onClick={() => {
            if (clean) addDust();
            setClean(!clean);
          }}
          className="app-press min-h-[46px] shrink-0 rounded-[10px] border border-[#102636]/40 px-4 text-[15px] font-semibold hover:border-[#102636]"
        >
          {clean ? "Make it dusty" : "Wipe it for me"}
        </button>
      </div>
    </div>
  );
}
