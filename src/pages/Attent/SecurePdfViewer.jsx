import React, { useEffect, useMemo, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import { RefreshCcw } from "lucide-react";
import { isSlidesUrl } from "@/lib/docs";

// pdf.js worker (Vite)
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
).toString();

const blockEvent = (e) => e.preventDefault();

/**
 * Sandboxed iframe: no `allow-popups` => the embedded viewer can't open a new tab
 * (Drive "pop-out" / Google viewer "open" buttons stop working).
 * A transparent overlay also covers the top-right toolbar area.
 */
export const SecureEmbed = ({ src, title }) => (
    <div className="relative w-full h-full" onContextMenu={blockEvent}>
        <iframe
            src={src}
            title={title}
            className="w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin"
            referrerPolicy="no-referrer"
        />
        {/* covers the pop-out / download buttons of Drive & Google viewer */}
        <div className="absolute top-0 right-0 w-28 h-14 z-10" />
    </div>
);

/**
 * Renders the PDF pages onto <canvas> with pdf.js.
 * No browser PDF toolbar => no download / print / open-in-new-tab buttons.
 */
/**
 * A PowerPoint (.pptx): the slides are drawn inside the page with pptx-preview (as on the teacher site) —
 * view only, no download button, nothing sent anywhere.
 */
const SlidesViewer = ({ url, title }) => {
    const box = useRef(null);
    const host = useRef(null);
    const [width, setWidth] = useState(0);
    const [data, setData] = useState(null);
    const [status, setStatus] = useState("loading"); // loading | ready | error
    const [tick, setTick] = useState(0);

    useEffect(() => {
        const el = box.current;
        if (!el) return undefined;
        const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        setStatus("loading");
        setData(null);
        fetch(url, { signal: controller.signal })
            .then((res) => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.arrayBuffer(); })
            .then((buf) => setData(buf))
            .catch((err) => { if (err.name !== "AbortError") setStatus("error"); });
        return () => controller.abort();
    }, [url, tick]);

    useEffect(() => {
        const el = host.current;
        if (!el || !data || !width) return undefined;
        let alive = true;
        let viewer = null;
        el.replaceChildren();
        const w = Math.min(width - 16, 1100);
        import("pptx-preview")
            .then(({ init }) => {
                if (!alive) return null;
                viewer = init(el, { width: w, height: Math.round((w * 9) / 16), mode: "list" });
                return viewer.preview(data.slice(0));
            })
            .then(() => alive && setStatus("ready"))
            .catch(() => alive && setStatus("error"));
        return () => { alive = false; try { viewer?.destroy(); } catch { /* already gone */ } el.replaceChildren(); };
    }, [data, width]);

    return (
        <div ref={box} className="w-full select-none" onContextMenu={blockEvent} aria-label={title}>
            {status === "loading" && <p className="py-16 text-center text-sm text-slate-500">Loading the slides…</p>}
            {status === "error" ? (
                <div className="py-16 text-center text-sm text-slate-500">
                    <p className="mb-3">The slides couldn&apos;t be shown.</p>
                    <button type="button" className="pl-btn" onClick={() => setTick((t) => t + 1)}><RefreshCcw size={14} /> Try again</button>
                </div>
            ) : (
                <div ref={host} className="pptx-host flex justify-center" />
            )}
        </div>
    );
};

/** A PDF (pdf.js, below) or a PowerPoint (.pptx, drawn in the page). */
const SecurePdfViewer = (props) => (isSlidesUrl(props.url) ? <SlidesViewer {...props} /> : <PdfPagesViewer {...props} />);

const PdfPagesViewer = ({ url, title }) => {
    const containerRef = useRef(null);
    const [width, setWidth] = useState(800);
    const [fileData, setFileData] = useState(null);
    const [numPages, setNumPages] = useState(0);
    const [status, setStatus] = useState("loading"); // loading | ready | error

    // Fetch the PDF bytes (needs CORS on the backend)
    useEffect(() => {
        let cancelled = false;
        setStatus("loading");
        setFileData(null);
        setNumPages(0);

        fetch(url)
            .then((res) => {
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                return res.arrayBuffer();
            })
            .then((buf) => {
                if (cancelled) return;
                setFileData(new Uint8Array(buf));
                setStatus("ready");
            })
            .catch((err) => {
                console.warn("PDF fetch failed, using Google viewer:", err);
                if (!cancelled) setStatus("error");
            });

        return () => {
            cancelled = true;
        };
    }, [url]);

    // Fit pages to container width
    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const ro = new ResizeObserver(([entry]) => {
            setWidth(Math.min(entry.contentRect.width - 32, 1000));
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    // Memoized so react-pdf doesn't reload on every render
    const file = useMemo(
        () => (fileData ? { data: fileData } : null),
        [fileData],
    );

    const loader = (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white/80">
            <RefreshCcw size={28} className="animate-spin" />
            <span className="text-sm font-medium">Loading PDF…</span>
        </div>
    );

    // Fallback if CORS blocks the fetch
    if (status === "error") {
        return (
            <SecureEmbed
                title={title}
                src={`https://docs.google.com/viewer?url=${encodeURIComponent(
                    url,
                )}&embedded=true`}
            />
        );
    }

    return (
        <div
            ref={containerRef}
            className="w-full h-full overflow-y-auto select-none"
            onContextMenu={blockEvent}
            onDragStart={blockEvent}
            onCopy={blockEvent}
        >
            {status === "loading" || !file ? (
                loader
            ) : (
                <Document
                    file={file}
                    loading={loader}
                    onLoadSuccess={({ numPages }) => setNumPages(numPages)}
                    onLoadError={() => setStatus("error")}
                    className="flex flex-col items-center gap-4 py-4"
                >
                    {Array.from({ length: numPages }, (_, i) => (
                        <Page
                            key={i}
                            pageNumber={i + 1}
                            width={width}
                            renderTextLayer={false}
                            renderAnnotationLayer={false}
                            className="shadow-lg"
                        />
                    ))}
                </Document>
            )}
        </div>
    );
};

export default SecurePdfViewer;