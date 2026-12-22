import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/api/api";
import { useLiveTick } from "@/utils/live";
import { useStudentData } from "@/context/StudentData";
import { fmtDay } from "@/lib/portal";
import Icon from "@/components/portal/Icon";
import { EmptyCard, Page, PageHead, TypeDot } from "@/components/portal/ui";
import MaterialViewer from "@/pages/Lesson/parts/MaterialViewer";

const OTHER = "Reviews & evaluations";

/** By course and chapter: the session and answers files of the lessons the student is enrolled in,
 *  and the student's own live sessions (their notes, PDFs and videos open after attending). */
export default function ClassMaterials() {
  const { history, loading, ratingFor } = useStudentData();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [closed, setClosed] = useState({});
  const [files, setFiles] = useState(null);
  const [viewing, setViewing] = useState(null);

  const live = useLiveTick();
  useEffect(() => {
    let alive = true;
    api.get("/api/user/lessons/files")
      .then((r) => alive && setFiles(r?.data?.data?.lessons || []))
      .catch(() => alive && setFiles([]));
    return () => { alive = false; };
  }, [live]);

  const list = history || [];
  const lessonFiles = files || [];
  const courses = useMemo(
    () => [...new Set([...lessonFiles.map((l) => l.course?.name || "Other sessions"), ...list.map((s) => s.course || "Other sessions")])],
    [list, lessonFiles],
  );
  const current = courses.includes(course) ? course : courses[0];
  const mySessions = list.filter((s) => (s.course || "Other sessions") === current);
  const myFiles = lessonFiles.filter((l) => (l.course?.name || "Other sessions") === current);
  // chapters in the course's order (from the lesson files), then those only sessions have
  const chapterNames = [...new Set([...myFiles.map((l) => l.chapter?.name || OTHER), ...mySessions.map((s) => s.lessons[0]?.chapter?.name || OTHER)])];
  const groups = chapterNames.map((name) => ({
    name,
    files: myFiles.filter((l) => (l.chapter?.name || OTHER) === name),
    items: mySessions.filter((s) => (s.lessons[0]?.chapter?.name || OTHER) === name).sort((a, b) => a.iso.localeCompare(b.iso)),
  }));
  const busy = loading || files === null;

  return (
    <Page>
      <PageHead title="Class materials" text="Your lessons' session sheets and answers, and the notes, PDFs and videos from your live sessions — by course and chapter. Rate a session to open its materials." />
      {busy ? <div className="skel h-64"></div> : courses.length ? (
        <>
          <div className="flex flex-wrap gap-2 mb-5">
            {courses.map((c) => (
              <button key={c} onClick={() => setCourse(c)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${current === c ? "bg-one text-white border-one" : "bg-white text-slate-600 border-slate-200 hover:border-one hover:text-one"}`}>{c}</button>
            ))}
          </div>
          <div className="space-y-3">
            {groups.map((g) => {
              const key = `${current}|${g.name}`;
              const open = !closed[key];
              const count = [g.files.length ? `${g.files.length} lesson${g.files.length === 1 ? "" : "s"}` : "", g.items.length ? `${g.items.length} session${g.items.length === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ");
              return (
                <section key={key} className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                  <button onClick={() => setClosed((c) => ({ ...c, [key]: open }))} className="w-full flex items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-slate-50">
                    <span><span className="block text-[11px] font-extrabold uppercase tracking-wider text-one">{current}</span><span className="block font-bold text-slate-900">{g.name}</span></span>
                    <span className="text-xs font-bold text-slate-400 shrink-0">{count} {open ? "▲" : "▼"}</span>
                  </button>
                  {open && (
                    <div className="border-t border-slate-100 divide-y divide-slate-100">
                      {g.files.map((l) => (
                        <div key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3">
                          <span className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-green-50 text-green-600"><Icon name="pdf" size={17} /></span>
                          <button className="min-w-0 flex-[1_1_12rem] text-left" onClick={() => navigate(`/user/lesson/${l.id}`)}>
                            <span className="block font-bold text-slate-900 truncate hover:text-one">{l.name}</span>
                            <span className="block text-xs text-slate-500">Lesson files</span>
                          </button>
                          <span className="flex flex-wrap gap-2 ml-auto">
                            {l.session && <button className="pl-btn" onClick={() => setViewing({ kind: "pdf", title: `Session: ${l.name}`, url: l.session })}><Icon name="pdf" size={15} /> Session</button>}
                            {l.answers && <button className="pl-btn" onClick={() => setViewing({ kind: "pdf", title: `Answers: ${l.name}`, url: l.answers })}><Icon name="check" size={15} /> Answers</button>}
                          </span>
                        </div>
                      ))}
                      {g.items.map((s) => {
                        const attended = s.attendance === "present";
                        const lock = !attended || !ratingFor(s.id);
                        const state = !attended ? "Opens after you attend" : lock ? "Rate to open" : "Open";
                        return (
                          <button key={s.id} onClick={() => navigate(`/user/session/${s.id}`, { state: { from: "materials" } })} className="w-full flex flex-wrap sm:flex-nowrap items-center gap-x-4 gap-y-1 px-5 py-3 text-left hover:bg-slate-50">
                            <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${lock ? "bg-red-50 text-one" : "bg-green-50 text-green-600"}`}><Icon name={lock ? "lock" : "unlock"} size={17} /></span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-bold text-slate-900 truncate">{s.topic}</span>
                              <span className="block text-xs text-slate-500 truncate"><TypeDot type={s.type} />{s.type} · {fmtDay(s.iso)} · {s.teacher}</span>
                            </span>
                            <span className={`text-[11px] font-bold shrink-0 ${lock ? "text-one" : "text-green-700"}`}>{state}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        </>
      ) : (
        <EmptyCard title="No class materials yet" text="They appear here when you're enrolled in a course, and after your first live session." />
      )}
      {viewing && <MaterialViewer item={viewing} onClose={() => setViewing(null)} />}
    </Page>
  );
}
