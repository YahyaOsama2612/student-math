import { useEffect, useRef } from "react";
import HlsPlayer from "@/components/portal/HlsPlayer";
import SecurePdfViewer, { SecureEmbed } from "@/pages/Attent/SecurePdfViewer";

/** Google Drive share links → the embeddable /preview URL (other URLs pass through). */
export const toEmbedUrl = (url) => {
  if (!url || typeof url !== "string") return "";
  const m = url.match(/\/d\/([^/]+)/) || url.match(/id=([^&]+)/);
  return m && m[1] ? `https://drive.google.com/file/d/${m[1]}/preview` : url;
};
const isDrive = (url) => /drive\.google\.com|docs\.google\.com/.test(url || "");

/**
 * Full-screen viewer (design: Preview → pv-bg / pv-bar / pv-scroll).
 * item = { kind: "pdf" | "video" | "idea", title, url?, streamUrl?, bunnyGuid?, pdf?, video? }
 *  - pdf: Drive links are embedded, other files are drawn with pdf.js
 *  - video: streamUrl → HLS player, bunnyGuid → Bunny iframe, url → embedded (Drive) player
 *  - idea: its video and its PDF together (video beside the PDF on wide screens, above it on phones);
 *    an idea with only one of them shows just that one
 */
const pdfBody = (url, title) => {
  const src = toEmbedUrl(url);
  return isDrive(src)
    ? <div className="flex-1 min-h-0 p-2 sm:p-4"><SecureEmbed src={src} title={title} /></div>
    : <div className="pv-scroll"><SecurePdfViewer url={url} title={title} /></div>;
};
const player = (v, title) => {
  if (v.streamUrl) return <HlsPlayer key={v.streamUrl} src={v.streamUrl} title={title} />;
  if (v.bunnyGuid) return (
    <iframe
      src={`https://iframe.mediadelivery.net/embed/427553/${v.bunnyGuid}?autoplay=true&loop=false&muted=false&preload=true&responsive=true`}
      title={title}
      className="w-full h-full border-0"
      loading="lazy"
      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
      allowFullScreen
    ></iframe>
  );
  return <SecureEmbed src={toEmbedUrl(v.url)} title={title} />;
};
const videoBody = (v, title) => (v.streamUrl || v.bunnyGuid)
  ? (
    <div className="flex-1 min-h-0 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl aspect-video bg-black rounded-xl overflow-hidden">{player(v, title)}</div>
    </div>
  )
  : <div className="flex-1 min-h-0 p-2 sm:p-4">{player(v, title)}</div>;
export default function MaterialViewer({ item, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !document.fullscreenElement && onClose();
    document.addEventListener("keydown", onKey);
    document.body.classList.add("overflow-hidden");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("overflow-hidden");
    };
  }, [onClose]);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) ref.current?.requestFullscreen?.().catch((err) => console.error(err));
    else document.exitFullscreen();
  };

  let body, kind;
  if (item.kind === "idea" && item.pdf && item.video) {
    kind = "Video + PDF";
    body = (
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        <div className="shrink-0 lg:w-[48%] p-2 sm:p-4 lg:pr-2 flex items-start justify-center">
          <div className="w-full aspect-video bg-black rounded-xl overflow-hidden">{player(item.video, item.title)}</div>
        </div>
        <div className="flex-1 min-h-0 flex flex-col">{pdfBody(item.pdf, item.title)}</div>
      </div>
    );
  } else if (item.kind === "idea") {
    kind = item.video ? "Video" : "PDF";
    body = item.video ? videoBody(item.video, item.title) : pdfBody(item.pdf, item.title);
  } else if (item.kind === "pdf") {
    kind = "PDF";
    body = pdfBody(item.url, item.title);
  } else {
    kind = "Video";
    body = videoBody(item, item.title);
  }

  return (
    <div ref={ref} className="pv-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pv-bar">
        <span className="pv-kind">{kind}</span>
        <p className="text-sm font-semibold text-white truncate flex-1 min-w-0">{item.title}</p>
        <button className="pv-tool wide hidden sm:inline-flex" onClick={toggleFullScreen}>Fullscreen</button>
        <button className="pv-tool" onClick={onClose} aria-label="Close preview">✕</button>
      </div>
      {body}
    </div>
  );
}
