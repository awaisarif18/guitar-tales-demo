// src/app/page.js
"use client";

import { useRef, useState, useEffect } from "react";

export default function Home() {
  const notationRef = useRef(null);
  const videoRef = useRef(null);
  const playerRef = useRef(null);

  const [ready, setReady] = useState(false);
  const [fileData, setFileData] = useState(null);
  const [tempo, setTempo] = useState(120);
  const [loopBars, setLoopBars] = useState([1, 4]);
  const [videoSrc, setVideoSrc] = useState("");
  const [isYT, setIsYT] = useState(false);

  // A) Wait for the UMD script to populate window.alphaTab
  useEffect(() => {
    if (window.alphaTab?.AlphaTabApi) {
      setReady(true);
    } else {
      const s = document.querySelector('script[src*="alphaTab.min.js"]');
      s?.addEventListener("load", () => setReady(true));
    }
  }, []);

  // B) When ready + file chosen, load into AlphaTabApi → .player
  useEffect(() => {
    if (!ready || !fileData || !notationRef.current) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const buffer = reader.result; // ArrayBuffer

      const { AlphaTabApi } = window.alphaTab;
      const api = new AlphaTabApi(notationRef.current, {
        player: {
          enablePlayer: true,
          soundFont:
            "https://cdn.jsdelivr.net/npm/@coderline/alphatab@latest/dist/soundfont/sonivox.sf2",
          scrollElement: notationRef.current,
        },
      });

      // load your bytes
      await api.load(buffer);

      // now grab the controller
      const ctrl = api.player;
      playerRef.current = ctrl;

      // set initial tempo
      ctrl.setTempo(tempo);
    };

    reader.readAsArrayBuffer(fileData);
  }, [ready, fileData]);

  // C) Tempo slider → controller.setTempo
  useEffect(() => {
    playerRef.current?.setTempo(tempo);
  }, [tempo]);

  // D) Video → notation sync
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !playerRef.current) return;
    const onTime = () => playerRef.current.seek(vid.currentTime * 1000);
    vid.addEventListener("timeupdate", onTime);
    return () => vid.removeEventListener("timeupdate", onTime);
  }, [videoSrc]);

  // Playback controls on the controller
  const play = () => playerRef.current?.play();
  const pause = () => playerRef.current?.pause();
  const stop = () => {
    playerRef.current?.stop();
    videoRef.current?.pause();
  };
  const rewind = () => {
    playerRef.current?.jumpTo(0);
    if (videoRef.current) videoRef.current.currentTime = 0;
  };
  const loop = () => {
    const [s, e] = [loopBars[0] - 1, loopBars[1] - 1];
    playerRef.current?.setLoopRange(s, e);
    playerRef.current?.setLoop(true);
    playerRef.current?.play();
  };

  // URL input (YouTube / MP4)
  const onURLBlur = (e) => {
    const u = e.target.value.trim();
    if (!u) return;
    const m = u.match(
      /(?:youtu\.be\/|youtube\.com\/watch\?v=)([A-Za-z0-9_-]{11})/
    );
    if (m) {
      setVideoSrc(`https://www.youtube.com/embed/${m[1]}?enablejsapi=1`);
      setIsYT(true);
    } else {
      setVideoSrc(u);
      setIsYT(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-6 p-6">
      {/* NOTATION + CONTROLS */}
      <div className="flex-1 space-y-4">
        <div
          ref={notationRef}
          className="h-80 max-w-full border border-gray-300 bg-white overflow-auto"
        />
        <div className="flex flex-wrap gap-2">
          {["Play", "Pause", "Stop", "Rewind", "Loop"].map((lbl) => (
            <button
              key={lbl}
              onClick={
                {
                  Play: play,
                  Pause: pause,
                  Stop: stop,
                  Rewind: rewind,
                  Loop: loop,
                }[lbl]
              }
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-500 focus:outline-none focus:ring"
            >
              {lbl}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2">
            Tempo:
            <input
              type="number"
              value={tempo}
              onChange={(e) => setTempo(+e.target.value)}
              className="w-20 border rounded px-2 py-1 focus:outline-none focus:ring"
            />
          </label>
          <label className="flex items-center gap-2">
            Loop bars:
            <input
              type="number"
              value={loopBars[0]}
              onChange={(e) => setLoopBars([+e.target.value, loopBars[1]])}
              className="w-16 border rounded px-2 py-1 focus:outline-none focus:ring"
            />
            –
            <input
              type="number"
              value={loopBars[1]}
              onChange={(e) => setLoopBars([loopBars[0], +e.target.value])}
              className="w-16 border rounded px-2 py-1 focus:outline-none focus:ring"
            />
          </label>
        </div>
        <input
          type="file"
          accept=".gp,.gp8,.gpx,.xml,.musicxml"
          onChange={(e) => setFileData(e.target.files?.[0] || null)}
          className="block w-full border rounded px-3 py-2 focus:outline-none focus:ring"
        />
      </div>

      {/* VIDEO SIDE */}
      <div className="flex-1 space-y-4">
        <div className="relative pb-[56.25%] bg-black max-w-full">
          {isYT && videoSrc ? (
            <iframe
              src={videoSrc}
              allow="autoplay; fullscreen"
              className="absolute inset-0 w-full h-full"
            />
          ) : (
            videoSrc && (
              <video
                ref={videoRef}
                src={videoSrc}
                controls
                className="absolute inset-0 w-full h-full"
              />
            )
          )}
        </div>
        <input
          type="text"
          placeholder="Paste YouTube or MP4 URL, then click outside"
          onBlur={onURLBlur}
          className="w-full border rounded px-3 py-2 focus:outline-none focus:ring"
        />
      </div>
    </div>
  );
}
