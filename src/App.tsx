import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlarmClock,
  ArrowUpRight,
  Check,
  CheckCheck,
  ChevronRight,
  CircleHelp,
  CloudSun,
  Cpu,
  ListTodo,
  MessageCircle,
  Moon,
  MoreHorizontal,
  NotebookPen,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  Settings2,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import "./App.css";

type Task = { id: number; title: string; done: boolean; time: string };
type Message = { role: "assistant" | "user"; text: string };
const read = <T,>(key: string, fallback: T): T => {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
};
const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};
const initialTasks: Task[] = [
  { id: 1, title: "Review project notes", done: true, time: "9:00 AM" },
  { id: 2, title: "Finish todayâ€™s reading", done: false, time: "11:30 AM" },
  { id: 3, title: "Take a little break", done: false, time: "2:00 PM" },
];

function App() {
  const [tab, setTab] = useState("Home");
  const [tasks, setTasks] = useState<Task[]>(() =>
    read("mahiru-tasks", initialTasks),
  );
  const [notes, setNotes] = useState(() =>
    read(
      "mahiru-notes",
      "A little reminder: progress is still progress, even when itâ€™s slow.",
    ),
  );
  const [dark, setDark] = useState(() => read("mahiru-dark", false));
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [chat, setChat] = useState<Message[]>([
    {
      role: "assistant",
      text: "Hi there! Iâ€™m here with you. Whatâ€™s on your mind today?",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [newTask, setNewTask] = useState("");
  const [system, setSystem] = useState({ cpu: 18, memory: 0, total: 0 });
  const [notice, setNotice] = useState("");

  useEffect(() => {
    localStorage.setItem("mahiru-tasks", JSON.stringify(tasks));
  }, [tasks]);
  useEffect(() => {
    localStorage.setItem("mahiru-notes", JSON.stringify(notes));
  }, [notes]);
  useEffect(() => {
    localStorage.setItem("mahiru-dark", JSON.stringify(dark));
  }, [dark]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(
      () =>
        setSeconds((s) => {
          if (s <= 1) {
            setRunning(false);
            setNotice("Focus session complete. Time for a little break!");
            if (
              "Notification" in window &&
              Notification.permission === "granted"
            )
              new Notification("Focus session complete", {
                body: "You did well. Take a little break.",
              });
            return 0;
          }
          return s - 1;
        }),
      1000,
    );
    return () => clearInterval(id);
  }, [running]);
  useEffect(() => {
    const api = (
      window as Window & {
        mahiru?: {
          system: () => Promise<{ cpu: number; memory: number; total: number }>;
        };
      }
    ).mahiru;
    if (!api) return;
    const update = () =>
      api
        .system()
        .then(setSystem)
        .catch(() => undefined);
    update();
    const id = window.setInterval(update, 5000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(""), 5000);
    return () => clearTimeout(id);
  }, [notice]);

  const completed = tasks.filter((t) => t.done).length;
  const dateLabel = new Intl.DateTimeFormat("en", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
  const timerLabel = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  const progress = useMemo(
    () => Math.max(0, (25 * 60 - seconds) / (25 * 60)),
    [seconds],
  );
  const addTask = () => {
    if (!newTask.trim()) return;
    setTasks((ts) => [
      ...ts,
      { id: Date.now(), title: newTask.trim(), done: false, time: "Today" },
    ]);
    setNewTask("");
  };
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setChat((c) => [
      ...c,
      { role: "user", text },
      {
        role: "assistant",
        text: /tired|break|stress/i.test(text)
          ? "Youâ€™ve been doing your best. Maybe take a slow breath and a short break? Iâ€™ll be right here when youâ€™re ready."
          : /task|todo|work|study/i.test(text)
            ? "One small step at a time. Pick the easiest next action, and we can work through it together."
            : "Iâ€™m glad you told me. Would you like to write that down in your notes, or talk through it a little more?",
      },
    ]);
    setDraft("");
  };
  const startNotice = () => {
    if ("Notification" in window && Notification.permission === "default")
      Notification.requestPermission();
    setNotice(
      "Reminders are ready. Iâ€™ll let you know when your focus session ends.",
    );
  };

  const nav = [
    { name: "Home", icon: Sun },
    { name: "Focus", icon: AlarmClock },
    { name: "To-do list", icon: ListTodo },
    { name: "Quick notes", icon: NotebookPen },
    { name: "AI chat", icon: MessageCircle },
  ];
  return (
    <main className={dark ? "app dark" : "app"}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Sparkles size={19} />
          </div>
          <span>
            Mahiru <span className="brand-light">Desktop Assistant</span>
          </span>
        </div>
        <div className="profile">
          <div className="avatar">M</div>
          <div>
            <strong>Your little space</strong>
            <small>Here for your day</small>
          </div>
          <MoreHorizontal size={18} className="muted" />
        </div>
        <div className="nav-label">YOUR SPACE</div>
        <nav>
          {nav.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${tab === name ? "active" : ""}`}
              onClick={() => setTab(name)}
            >
              <Icon size={18} />
              <span>{name}</span>
              {name === "To-do list" && (
                <span className="nav-count">
                  {tasks.filter((t) => !t.done).length}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon">
              <CloudSun size={18} />
            </div>
            <strong>A gentle reminder</strong>
            <p>
              You donâ€™t have to do it all today. Just the next little thing.
            </p>
          </div>
          <button className="nav-item" onClick={() => setTab("Settings")}>
            <Settings2 size={18} />
            <span>Settings</span>
          </button>
          <div className="version">
            MAHIRU DESKTOP <span>v1.0</span>
          </div>
        </div>
      </aside>
      <section className="workspace">
        <header className="topbar">
          <div className="crumb">
            My space <ChevronRight size={14} />
            <strong>{tab}</strong>
          </div>
          <div className="top-actions">
            <button
              className="icon-button"
              aria-label="Toggle theme"
              onClick={() => setDark((v) => !v)}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              className="icon-button"
              aria-label="Reminders"
              onClick={startNotice}
            >
              <AlarmClock size={17} />
            </button>
            <div className="top-avatar">M</div>
          </div>
        </header>
        <div className="content">
          {tab === "Home" && (
            <>
              <div className="welcome">
                <div>
                  <div className="eyebrow">
                    {dateLabel.toUpperCase()} <span>Â·</span> A FRESH START
                  </div>
                  <h1>
                    {greeting()}, Mahiru Dev <span className="wave">âœ³</span>
                  </h1>
                  <p>Letâ€™s make today a little lighter, one thing at a time.</p>
                </div>
                <div className="welcome-art">
                  <div className="sun-disc">
                    <Sun size={42} />
                  </div>
                  <span className="art-spark s1">âœ³</span>
                  <span className="art-spark s2">Â·</span>
                  <span className="art-cloud">â˜</span>
                </div>
              </div>
              <div className="section-heading">
                <div>
                  <h2>Your day, gently organized</h2>
                  <p>A little structure, with room to breathe.</p>
                </div>
                <span className="today-pill">
                  <span /> TODAY
                </span>
              </div>
              <div className="dashboard-grid">
                <section className="card focus-card">
                  <div className="card-head">
                    <div className="card-title">
                      <div className="small-icon peach">
                        <AlarmClock size={17} />
                      </div>
                      <div>
                        <h3>Focus time</h3>
                        <span>A little progress goes a long way</span>
                      </div>
                    </div>
                    <button
                      className="text-link"
                      onClick={() => setTab("Focus")}
                    >
                      Open timer <ArrowUpRight size={14} />
                    </button>
                  </div>
                  <div className="timer-row">
                    <div
                      className="timer-ring"
                      style={
                        {
                          "--progress": `${progress * 100}%`,
                        } as React.CSSProperties
                      }
                    >
                      <div className="timer-inner">
                        <span>{timerLabel}</span>
                        <small>
                          {running
                            ? "FOCUSING"
                            : seconds === 0
                              ? "COMPLETE"
                              : "READY WHEN YOU ARE"}
                        </small>
                      </div>
                    </div>
                    <div className="timer-copy">
                      <div className="focus-quote">
                        â€œAlmost everything will work again if you unplug it for
                        a few minutes, including you.â€
                      </div>
                      <div className="timer-controls">
                        <button
                          className="primary-button"
                          onClick={() =>
                            seconds === 0
                              ? (setSeconds(1500), setRunning(false))
                              : setRunning((v) => !v)
                          }
                        >
                          {seconds === 0 ? (
                            <RotateCcw size={15} />
                          ) : running ? (
                            <Pause size={15} />
                          ) : (
                            <Play size={15} />
                          )}{" "}
                          {seconds === 0
                            ? "Reset"
                            : running
                              ? "Pause session"
                              : "Start focusing"}
                        </button>
                        <button
                          className="round-button"
                          aria-label="Reset timer"
                          onClick={() => {
                            setSeconds(1500);
                            setRunning(false);
                          }}
                        >
                          <RotateCcw size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
                <section className="card tasks-card">
                  <div className="card-head">
                    <div className="card-title">
                      <div className="small-icon lilac">
                        <ListTodo size={17} />
                      </div>
                      <div>
                        <h3>Todayâ€™s little things</h3>
                        <span>
                          {completed} of {tasks.length} finished
                        </span>
                      </div>
                    </div>
                    <button
                      className="text-link"
                      onClick={() => setTab("To-do list")}
                    >
                      See all <ArrowUpRight size={14} />
                    </button>
                  </div>
                  <div className="task-progress">
                    <div>
                      <span
                        style={{
                          width: `${tasks.length ? (completed / tasks.length) * 100 : 0}%`,
                        }}
                      />
                    </div>
                    <small>
                      {tasks.length
                        ? Math.round((completed / tasks.length) * 100)
                        : 0}
                      %
                    </small>
                  </div>
                  <div className="task-list">
                    {tasks.slice(0, 4).map((t) => (
                      <div
                        className={`task-row ${t.done ? "done" : ""}`}
                        key={t.id}
                      >
                        <button
                          className="check"
                          onClick={() =>
                            setTasks((ts) =>
                              ts.map((x) =>
                                x.id === t.id ? { ...x, done: !x.done } : x,
                              ),
                            )
                          }
                        >
                          {t.done && <Check size={13} />}
                        </button>
                        <span>{t.title}</span>
                        <small>{t.time}</small>
                      </div>
                    ))}
                  </div>
                  <button
                    className="add-inline"
                    onClick={() => setTab("To-do list")}
                  >
                    <Plus size={15} /> Add a little thing
                  </button>
                </section>
                <section className="card note-card">
                  <div className="card-head">
                    <div className="card-title">
                      <div className="small-icon butter">
                        <NotebookPen size={17} />
                      </div>
                      <div>
                        <h3>A note to yourself</h3>
                        <span>Your thoughts, safe and sound</span>
                      </div>
                    </div>
                    <button
                      className="icon-button soft"
                      onClick={() => setTab("Quick notes")}
                    >
                      <ArrowUpRight size={15} />
                    </button>
                  </div>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Write yourself a little noteâ€¦"
                  />
                  <div className="note-footer">
                    <span>
                      <Check size={12} /> Saved automatically
                    </span>
                    <span>{notes.length} characters</span>
                  </div>
                </section>
                <section className="card system-card">
                  <div className="card-head">
                    <div className="card-title">
                      <div className="small-icon mint">
                        <Activity size={17} />
                      </div>
                      <div>
                        <h3>Your computer</h3>
                        <span>All looking comfy</span>
                      </div>
                    </div>
                    <span className="live-indicator">
                      <i /> LIVE
                    </span>
                  </div>
                  <div className="system-stats">
                    <div className="stat">
                      <div className="stat-top">
                        <span>
                          <Cpu size={14} /> CPU
                        </span>
                        <strong>{system.cpu}%</strong>
                      </div>
                      <div className="stat-bar">
                        <i style={{ width: `${system.cpu}%` }} />
                      </div>
                      <small>Nice and easy</small>
                    </div>
                    <div className="stat">
                      <div className="stat-top">
                        <span>
                          <Activity size={14} /> MEMORY
                        </span>
                        <strong>
                          {system.memory ? `${system.memory}%` : "â€”"}
                        </strong>
                      </div>
                      <div className="stat-bar mem">
                        <i style={{ width: `${system.memory}%` }} />
                      </div>
                      <small>
                        {system.total
                          ? `${(system.total / 1024).toFixed(1)} GB total`
                          : "System monitor"}
                      </small>
                    </div>
                  </div>
                </section>
              </div>
              <div className="bottom-note">
                <span>âœ¿</span> Thereâ€™s no rush. Youâ€™re right where you need to
                be.
              </div>
            </>
          )}
          {tab === "Focus" && (
            <div className="page-wrap">
              <div className="eyebrow">TAKE IT ONE SESSION AT A TIME</div>
              <h1>Your focus corner</h1>
              <p className="page-sub">A little quiet time, just for you.</p>
              <section className="card focus-page">
                <div
                  className="timer-ring large"
                  style={
                    {
                      "--progress": `${progress * 100}%`,
                    } as React.CSSProperties
                  }
                >
                  <div className="timer-inner">
                    <span>{timerLabel}</span>
                    <small>{running ? "FOCUSING" : "READY WHEN YOU ARE"}</small>
                  </div>
                </div>
                <h2>
                  {running
                    ? "Youâ€™re doing lovely work."
                    : "Ready to settle in?"}
                </h2>
                <p>25 minutes of focus, then a well-earned little break.</p>
                <div className="timer-controls">
                  <button
                    className="primary-button"
                    onClick={() => setRunning((v) => !v)}
                  >
                    {running ? <Pause size={16} /> : <Play size={16} />}{" "}
                    {running ? "Pause session" : "Start focusing"}
                  </button>
                  <button
                    className="round-button"
                    onClick={() => {
                      setSeconds(1500);
                      setRunning(false);
                    }}
                  >
                    <RotateCcw size={15} /> Reset
                  </button>
                </div>
              </section>
            </div>
          )}
          {tab === "To-do list" && (
            <div className="page-wrap">
              <div className="eyebrow">SMALL STEPS COUNT</div>
              <h1>Your little things</h1>
              <p className="page-sub">Make space for what matters today.</p>
              <section className="card full-card">
                <div className="add-task">
                  <input
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addTask()}
                    placeholder="Whatâ€™s one thing youâ€™d like to do?"
                  />
                  <button className="primary-button" onClick={addTask}>
                    <Plus size={16} /> Add task
                  </button>
                </div>
                <div className="task-list expanded">
                  {tasks.map((t) => (
                    <div
                      className={`task-row ${t.done ? "done" : ""}`}
                      key={t.id}
                    >
                      <button
                        className="check"
                        onClick={() =>
                          setTasks((ts) =>
                            ts.map((x) =>
                              x.id === t.id ? { ...x, done: !x.done } : x,
                            ),
                          )
                        }
                      >
                        {t.done && <Check size={13} />}
                      </button>
                      <span>{t.title}</span>
                      <small>{t.time}</small>
                      <button
                        className="delete-button"
                        aria-label="Delete task"
                        onClick={() =>
                          setTasks((ts) => ts.filter((x) => x.id !== t.id))
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
                {tasks.length === 0 && (
                  <div className="empty">
                    A clear page. Add a little thing whenever youâ€™re ready.
                  </div>
                )}
              </section>
            </div>
          )}
          {tab === "Quick notes" && (
            <div className="page-wrap">
              <div className="eyebrow">A SOFT PLACE TO LAND YOUR THOUGHTS</div>
              <h1>Your notes</h1>
              <p className="page-sub">Keep the little thoughts close.</p>
              <section className="card full-card notes-full">
                <div className="note-toolbar">
                  <span>
                    <NotebookPen size={16} /> Untitled note
                  </span>
                  <span>
                    <Check size={13} /> Saves automatically
                  </span>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Start writingâ€¦"
                />
              </section>
            </div>
          )}
          {tab === "AI chat" && (
            <div className="page-wrap chat-page">
              <div className="eyebrow">A FRIENDLY LITTLE CONVERSATION</div>
              <h1>A moment with Mahiru</h1>
              <p className="page-sub">
                A gentle chat companion, right here at your desk.
              </p>
              <section className="card chat-card">
                <div className="chat-messages">
                  {chat.map((m, i) => (
                    <div key={i} className={`message ${m.role}`}>
                      <div className="message-avatar">
                        {m.role === "assistant" ? "M" : "Y"}
                      </div>
                      <p>{m.text}</p>
                    </div>
                  ))}
                </div>
                <div className="chat-compose">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && send()}
                    placeholder="Tell me whatâ€™s on your mindâ€¦"
                  />
                  <button className="primary-button" onClick={send}>
                    <Send size={15} /> Send
                  </button>
                </div>
                <div className="chat-foot">
                  <Sparkles size={13} /> Your messages stay on this device. No
                  AI service is connected yet.
                </div>
              </section>
            </div>
          )}
          {tab === "Settings" && (
            <div className="page-wrap">
              <div className="eyebrow">MAKE YOURSELF AT HOME</div>
              <h1>A few preferences</h1>
              <p className="page-sub">
                Shape your space to feel a little more like you.
              </p>
              <section className="card full-card settings-row">
                <div className="settings-icon">
                  <Moon size={18} />
                </div>
                <div>
                  <h3>Evening theme</h3>
                  <p>A softer, darker look for late nights.</p>
                </div>
                <button
                  className={`toggle ${dark ? "on" : ""}`}
                  onClick={() => setDark((v) => !v)}
                >
                  <i />
                </button>
              </section>
              <section className="card full-card settings-row">
                <div className="settings-icon">
                  <AlarmClock size={18} />
                </div>
                <div>
                  <h3>Desktop reminders</h3>
                  <p>Get a notification when a focus session ends.</p>
                </div>
                <button className="secondary-button" onClick={startNotice}>
                  Enable reminders
                </button>
              </section>
              <div className="local-note">
                <CircleHelp size={16} /> Your tasks and notes are saved locally
                in this browser profile. AI chat currently runs as a private,
                offline companion.
              </div>
            </div>
          )}
        </div>
      </section>
      {notice && (
        <div className="toast">
          <CheckCheck size={17} />
          {notice}
          <button onClick={() => setNotice("")}>
            <X size={15} />
          </button>
        </div>
      )}
    </main>
  );
}
export default App;

