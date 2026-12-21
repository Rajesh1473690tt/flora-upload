"use client";
import { useEffect, useRef, useState } from "react";
import { upload } from "@vercel/blob/client";

const FLOWERS = ["🌸", "🌺", "🌼", "🌷", "🌹", "💮", "🌻"];
const MAX = 100 * 1024 * 1024;
const ID_CHARS = "abcdefghijklmnopqrstuvwxyz0123456789";
const rid = () => Array.from({ length: 6 }, () => ID_CHARS[Math.floor(Math.random() * ID_CHARS.length)]).join("");

function Flowers() {
  const [list, setList] = useState([]);
  useEffect(() => {
    setList(Array.from({ length: 16 }, (_, i) => ({
      e: FLOWERS[i % FLOWERS.length], left: Math.random() * 100, size: 18 + Math.random() * 22,
      fall: 9 + Math.random() * 10, sway: 2 + Math.random() * 3, delay: -Math.random() * 15,
    })));
  }, []);
  return list.map((f, i) => (
    <span key={i} className="petal" style={{ left: f.left + "vw", fontSize: f.size, animationDuration: `${f.fall}s,${f.sway}s`, animationDelay: `${f.delay}s,0s` }}>{f.e}</span>
  ));
}

async function copy(text) {
  try { await navigator.clipboard.writeText(text); }
  catch { const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove(); }
}

export default function Home() {
  const [files, setFiles] = useState([]), [over, setOver] = useState(false), [copied, setCopied] = useState("");
  const inputRef = useRef(null);

  const patch = (id, p) => setFiles((l) => l.map((f) => (f.id === id ? { ...f, ...p } : f)));

  async function start(list) {
    for (const file of Array.from(list)) {
      const id = rid() + rid();
      const isVideo = file.type.startsWith("video/");
      if (!isVideo && !file.type.startsWith("image/")) { setFiles((l) => [{ id, name: file.name, error: "ONLY IMAGES AND VIDEOS" }, ...l]); continue; }
      if (file.size > MAX) { setFiles((l) => [{ id, name: file.name, error: "FILE IS OVER 100 MB" }, ...l]); continue; }
      setFiles((l) => [{ id, name: file.name, video: isVideo, preview: URL.createObjectURL(file), progress: 0 }, ...l]);
      const ext = (file.name.split(".").pop() || (isVideo ? "mp4" : "png")).toLowerCase().replace(/[^a-z0-9]/g, "");
      try {
        const blob = await upload(`${rid()}.${ext}`, file, {
          access: "public", handleUploadUrl: "/api/upload", contentType: file.type,
          onUploadProgress: (e) => patch(id, { progress: Math.round(e.percentage) }),
        });
        patch(id, { url: blob.url, progress: 100 });
      } catch (e) { patch(id, { error: "UPLOAD FAILED. TRY AGAIN." }); }
    }
  }
  const done = files.filter((f) => f.url);

  return (
    <>
      <div className="bg" /><Flowers /><div className="edge glow" /><div className="edge" />
      <main className="app">
        <h1>FLORA UPLOAD</h1>
        <p className="sub">IMAGE • VIDEO • LINK</p>
        <div className="card">
          <label className={`drop ${over ? "over" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); start(e.dataTransfer.files); }}>
            ⬆ TAP TO CHOOSE IMAGE OR VIDEO<small>MAX 100 MB EACH</small>
            <input ref={inputRef} type="file" accept="image/*,video/*" multiple onChange={(e) => { start(e.target.files); e.target.value = ""; }} />
          </label>
          {done.length > 1 && (
            <div className="btns"><button className="ghost" onClick={async () => { await copy(done.map((f) => f.url).join("\n")); setCopied("all"); setTimeout(() => setCopied(""), 1500); }}>{copied === "all" ? "COPIED ✓" : "COPY ALL LINKS"}</button></div>
          )}
          {files.map((f) => (
            <div className="file" key={f.id}>
              {f.preview && (f.video ? <video className="th" src={f.preview} muted playsInline /> : <img className="th" src={f.preview} alt="" />)}
              <div className="info">
                <div className="name">{f.name}</div>
                {f.error ? <div className="err">{f.error}</div> : !f.url ? <div className="bar"><i style={{ width: f.progress + "%" }} /></div> : (
                  <>
                    <div className="link">{f.url}</div>
                    <div className="btns">
                      <button onClick={async () => { await copy(f.url); setCopied(f.id); setTimeout(() => setCopied(""), 1500); }}>{copied === f.id ? "COPIED ✓" : "COPY LINK"}</button>
                      <button className="ghost" onClick={() => window.open(f.url, "_blank")}>OPEN</button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
