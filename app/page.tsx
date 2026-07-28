"use client";

import { useEffect, useMemo, useState } from "react";

type ReportStatus = "fresh" | "unconfirmed" | "clear";
type ReportKind = "presence" | "barrier" | "crowd" | "force" | "clear";

type Report = {
  id: number;
  type: string;
  location: string;
  detail: string;
  age: string;
  time: string;
  status: ReportStatus;
  confirmations: number;
  lastConfirmed: string;
  kind: ReportKind;
  x: number;
  y: number;
};

const initialReports: Report[] = [
  {
    id: 1,
    type: "Riot police",
    location: "Kashmere Gate",
    detail: "Heavy crowd-control presence reported",
    age: "8m",
    time: "12:47",
    status: "fresh",
    confirmations: 4,
    lastConfirmed: "2m ago",
    kind: "crowd",
    x: 70,
    y: 31,
  },
  {
    id: 2,
    type: "Barricade",
    location: "Karol Bagh",
    detail: "Road partially blocked; traffic affected",
    age: "3m",
    time: "12:41",
    status: "fresh",
    confirmations: 2,
    lastConfirmed: "1m ago",
    kind: "barrier",
    x: 30,
    y: 55,
  },
  {
    id: 3,
    type: "Police spotted",
    location: "Jama Masjid",
    detail: "Increased police presence",
    age: "15m",
    time: "12:35",
    status: "unconfirmed",
    confirmations: 0,
    lastConfirmed: "No confirmations",
    kind: "presence",
    x: 62,
    y: 45,
  },
  {
    id: 4,
    type: "Area clear",
    location: "India Gate",
    detail: "No active presence at the moment",
    age: "22m",
    time: "12:28",
    status: "clear",
    confirmations: 3,
    lastConfirmed: "5m ago",
    kind: "clear",
    x: 67,
    y: 69,
  },
];

const reportTypes = [
  ["Police spotted", "Ordinary visible presence"],
  ["Barricade / checkpoint", "Roadblock, search or checking"],
  ["Stop or vehicle search", "A stop happening in public"],
  ["Riot police", "Crowd-control deployment"],
  ["Detention / arrests", "People being detained"],
  ["Force being used", "Lathi charge or physical force"],
  ["Tear gas / water cannon", "Active crowd-control measures"],
  ["Area clear", "Police leaving or situation cleared"],
  ["Other", "Something else observable"],
];

const mapLabels = [
  ["KINGSWAY CAMP", 49, 13],
  ["NORTH DELHI", 55, 25],
  ["SADAR BAZAR", 48, 36],
  ["CHANDNI CHOWK", 57, 45],
  ["KAROL BAGH", 15, 50],
  ["PAHARGANJ", 52, 53],
  ["CONNAUGHT PLACE", 43, 61],
  ["RAJINDER NAGAR", 34, 71],
  ["INDIA GATE", 73, 76],
  ["LAJPAT NAGAR", 76, 90],
];

function StatusMark({ status }: { status: ReportStatus }) {
  if (status === "clear") {
    return (
      <span className="status-mark clear-mark">
        <span className="status-icon">✓</span>
        <span>CLEAR</span>
      </span>
    );
  }

  if (status === "unconfirmed") {
    return (
      <span className="status-mark">
        <span className="status-icon">P</span>
        <span>UNCONFIRMED</span>
      </span>
    );
  }

  return (
    <span className="status-mark fresh-mark">
      <span className="status-icon">P</span>
      <span>FRESH</span>
    </span>
  );
}

function FeedRow({
  report,
  active,
  onSelect,
}: {
  report: Report;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      className={`feed-row ${active ? "active" : ""} ${report.kind}`}
      onClick={onSelect}
      type="button"
      aria-label={`Open ${report.type} report at ${report.location}`}
    >
      <span className="feed-time">
        <strong>{report.time}</strong>
        <small>28 JUL</small>
      </span>
      <span className="feed-copy">
        <strong>{report.location}</strong>
        <small>{report.detail}</small>
      </span>
      <StatusMark status={report.status} />
    </button>
  );
}

function ReportModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (report: Report) => void;
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedType, setSelectedType] = useState("");
  const [location, setLocation] = useState("Connaught Place, Delhi");
  const [description, setDescription] = useState("");
  const [locating, setLocating] = useState(false);

  const detectLocation = () => {
    setLocating(true);
    if (!navigator.geolocation) {
      setLocation("Location unavailable — adjust manually");
      setLocating(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      () => {
        setLocation("Current location detected — pin ready to adjust");
        setLocating(false);
      },
      () => {
        setLocation("Location permission not granted — enter an area");
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 7000 },
    );
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const now = new Date();
    onSubmit({
      id: Date.now(),
      type: selectedType,
      location: location.replace(" — pin ready to adjust", ""),
      detail: description || "New community report",
      age: "now",
      time: now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }),
      status: selectedType === "Area clear" ? "clear" : "unconfirmed",
      confirmations: 0,
      lastConfirmed: "Awaiting confirmation",
      kind:
        selectedType === "Area clear"
          ? "clear"
          : selectedType.includes("Barricade")
            ? "barrier"
            : selectedType.includes("Riot") ||
                selectedType.includes("Tear gas")
              ? "crowd"
              : selectedType.includes("Force") ||
                  selectedType.includes("Detention")
                ? "force"
                : "presence",
      x: 47,
      y: 57,
    });
    setStep(3);
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <section
        className="report-modal paper-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-modal-title"
      >
        <div className="modal-topline">
          <span className="eyebrow">FIELD REPORT / {step.toString().padStart(2, "0")}</span>
          <button className="icon-button" onClick={onClose} type="button" aria-label="Close">
            ×
          </button>
        </div>

        {step === 1 && (
          <>
            <p className="kicker">STEP 01 / 02</p>
            <h2 id="report-modal-title">WHAT&apos;S GOING DOWN?</h2>
            <p className="modal-intro">
              Report only what you can safely observe. Never approach, follow, or interfere.
            </p>
            <div className="type-grid">
              {reportTypes.map(([type, descriptionText], index) => (
                <button
                  className={`type-option ${selectedType === type ? "selected" : ""}`}
                  key={type}
                  onClick={() => setSelectedType(type)}
                  type="button"
                >
                  <span>{(index + 1).toString().padStart(2, "0")}</span>
                  <strong>{type}</strong>
                  <small>{descriptionText}</small>
                </button>
              ))}
            </div>
            <button
              className="primary-action"
              disabled={!selectedType}
              onClick={() => setStep(2)}
              type="button"
            >
              ADD THE DETAILS <span>→</span>
            </button>
          </>
        )}

        {step === 2 && (
          <form onSubmit={submit}>
            <p className="kicker">STEP 02 / 02</p>
            <h2 id="report-modal-title">DROP THE RECEIPTS.</h2>
            <div className="selected-report-type">
              <span>REPORT TYPE</span>
              <strong>{selectedType}</strong>
              <button type="button" onClick={() => setStep(1)}>
                Change
              </button>
            </div>

            <label className="field-label" htmlFor="report-location">
              AREA OR LOCATION
            </label>
            <div className="location-field">
              <input
                id="report-location"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                maxLength={90}
                required
              />
              <button type="button" onClick={detectLocation}>
                {locating ? "Locating…" : "Locate me"}
              </button>
            </div>

            <div className="form-split">
              <label>
                <span className="field-label">WHEN?</span>
                <select defaultValue="right-now">
                  <option value="right-now">Right now</option>
                  <option value="5m">About 5 minutes ago</option>
                  <option value="15m">About 15 minutes ago</option>
                  <option value="30m">About 30 minutes ago</option>
                  <option value="other">Earlier / approximate</option>
                </select>
              </label>
              <label>
                <span className="field-label">PHOTO OR VIDEO</span>
                <span className="upload-field">
                  <input accept="image/*,video/*" type="file" />
                  <span>+ Add evidence</span>
                </span>
              </label>
            </div>

            <label className="field-label" htmlFor="report-description">
              WHAT WENT DOWN? <span>{description.length}/150</span>
            </label>
            <textarea
              id="report-description"
              placeholder="Keep it factual. Describe only what you observed."
              maxLength={150}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />

            <label className="safety-check">
              <input type="checkbox" required />
              <span>
                I am posting in good faith and have not included private addresses, identities,
                threats, or tactical information.
              </span>
            </label>

            <div className="privacy-note">
              <strong>PUBLICLY ANONYMOUS</strong>
              <span>Media metadata is removed before public display.</span>
            </div>

            <button className="primary-action" type="submit">
              SUBMIT REPORT <span>→</span>
            </button>
          </form>
        )}

        {step === 3 && (
          <div className="success-state">
            <span className="success-seal">✓</span>
            <p className="kicker">REPORT RECEIVED</p>
            <h2 id="report-modal-title">PIN DROPPED.</h2>
            <p>
              Your demo report has been added as unconfirmed. Nearby independent confirmations
              would increase its confidence.
            </p>
            <button className="primary-action" onClick={onClose} type="button">
              BACK TO THE MAP <span>→</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function SignInModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="sign-in-modal paper-panel" role="dialog" aria-modal="true">
        <button className="icon-button close-signin" onClick={onClose} type="button">
          ×
        </button>
        <p className="kicker">OPTIONAL ACCOUNT</p>
        <h2>SIGN IN. STAY LOW-KEY.</h2>
        <p>
          You do not need a public profile to report. An account helps you track corrections,
          follow locations, and see moderation decisions.
        </p>
        <button className="auth-button" type="button">
          Continue with phone
        </button>
        <button className="auth-button inverted" type="button">
          Continue with email
        </button>
        <small>This prototype does not create real accounts yet.</small>
      </section>
    </div>
  );
}

export default function Home() {
  const [reports, setReports] = useState(initialReports);
  const [activeId, setActiveId] = useState(1);
  const [activeView, setActiveView] = useState<"map" | "trending" | "rights">("map");
  const [showReport, setShowReport] = useState(false);
  const [showSignIn, setShowSignIn] = useState(false);
  const [mapScale, setMapScale] = useState(1);
  const [locationMessage, setLocationMessage] = useState("");

  const activeReport = useMemo(
    () => reports.find((report) => report.id === activeId) ?? reports[0],
    [activeId, reports],
  );

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
  }, []);

  const confirmReport = (id: number) => {
    setReports((current) =>
      current.map((report) =>
        report.id === id
          ? {
              ...report,
              confirmations: report.confirmations + 1,
              status: report.status === "clear" ? "clear" : "fresh",
              lastConfirmed: "Just now",
            }
          : report,
      ),
    );
  };

  const clearReport = (id: number) => {
    setReports((current) =>
      current.map((report) =>
        report.id === id
          ? {
              ...report,
              type: "Area clear",
              detail: "Community reports the area is now clear",
              status: "clear",
              kind: "clear",
              lastConfirmed: "Just now",
            }
          : report,
      ),
    );
  };

  const locateUser = () => {
    setLocationMessage("Locating…");
    if (!navigator.geolocation) {
      setLocationMessage("Location unavailable");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => setLocationMessage("You are near the centre of this demo map"),
      () => setLocationMessage("Enable location to centre the map"),
      { timeout: 7000 },
    );
  };

  const addReport = (report: Report) => {
    setReports((current) => [report, ...current]);
    setActiveId(report.id);
  };

  return (
    <main className="site-shell">
      <header className="masthead">
        <button className="wordmark" onClick={() => setActiveView("map")} type="button">
          REPORT A THULLA
        </button>
        <span className="registration-mark" aria-hidden="true">
          <i />
          <b>DEL/001</b>
          <small>28/07</small>
        </span>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <button
            className={activeView === "map" ? "active" : ""}
            onClick={() => setActiveView("map")}
            type="button"
          >
            Map
          </button>
          <button
            className={activeView === "trending" ? "active" : ""}
            onClick={() => setActiveView("trending")}
            type="button"
          >
            Trending
          </button>
          <button
            className={activeView === "rights" ? "active" : ""}
            onClick={() => setActiveView("rights")}
            type="button"
          >
            Know Your Rights
          </button>
        </nav>
        <button className="sign-in-button" onClick={() => setShowSignIn(true)} type="button">
          Sign in
        </button>
        <span className="crosshair" aria-hidden="true" />
      </header>

      {activeView === "map" && (
        <section className="dashboard" aria-label="Live community police activity map">
          <div className="map-panel">
            <div className="map-texture" style={{ transform: `scale(${mapScale})` }}>
              {Array.from({ length: 15 }).map((_, index) => (
                <span className={`road road-${index + 1}`} key={index} />
              ))}
              {mapLabels.map(([label, x, y]) => (
                <span
                  className="map-label"
                  key={label}
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  {label}
                </span>
              ))}
              <span className="city-label">DELHI</span>

              {reports.map((report) => (
                <button
                  className={`map-pin ${report.kind} ${activeId === report.id ? "active" : ""}`}
                  key={report.id}
                  onClick={() => setActiveId(report.id)}
                  style={{ left: `${report.x}%`, top: `${report.y}%` }}
                  type="button"
                  aria-label={`${report.type} at ${report.location}`}
                >
                  <span>{report.kind === "clear" ? "✓" : report.kind === "barrier" ? "///" : "P"}</span>
                </button>
              ))}
            </div>

            <div className="hero-copy">
              <p className="live-kicker">
                <span /> LIVE / DELHI
              </p>
              <h1>
                LIVE POLICE ACTIVITY,
                <br />
                MAPPED BY THE PUBLIC.
              </h1>
              <div className="unverified-tape">Community reports · Unverified · Demo data</div>
            </div>

            <div
              className={`active-callout ${activeReport.kind}`}
              style={{ left: `${Math.min(activeReport.x + 4, 66)}%`, top: `${Math.max(activeReport.y - 11, 21)}%` }}
            >
              <button onClick={() => setActiveId(0)} type="button" aria-label="Close report preview">
                ×
              </button>
              <strong>
                {activeReport.type} <span>· {activeReport.age}</span>
              </strong>
              <small>{activeReport.location}</small>
              <p>{activeReport.detail}</p>
              <b>{activeReport.status}</b>
            </div>

            <div className="map-controls">
              <button
                onClick={() => setMapScale((scale) => Math.min(scale + 0.08, 1.32))}
                type="button"
                aria-label="Zoom in"
              >
                +
              </button>
              <button
                onClick={() => setMapScale((scale) => Math.max(scale - 0.08, 0.88))}
                type="button"
                aria-label="Zoom out"
              >
                −
              </button>
              <button className="locate-button" onClick={locateUser} type="button">
                <span>◎</span> LOCATE ME
              </button>
              {locationMessage && <small>{locationMessage}</small>}
            </div>

            <article className="report-detail-card">
              <span className="detail-status">
                {activeReport.status === "fresh"
                  ? `CONFIRMED BY ${activeReport.confirmations}`
                  : activeReport.status.toUpperCase()}
              </span>
              <h2>{activeReport.type}</h2>
              <p>
                {activeReport.location} · Reported {activeReport.age} ago
              </p>
              <small>Last confirmed {activeReport.lastConfirmed}</small>
              <div>
                <button onClick={() => confirmReport(activeReport.id)} type="button">
                  STILL THERE
                </button>
                <button onClick={() => clearReport(activeReport.id)} type="button">
                  AREA CLEAR
                </button>
              </div>
            </article>

            <button className="report-cta" onClick={() => setShowReport(true)} type="button">
              <span>REPORT A THULLA</span>
              <b>→</b>
            </button>
          </div>

          <aside className="live-feed paper-panel">
            <div className="feed-header">
              <span className="live-title">LIVE FEED</span>
              <span className="broadcast-icon" aria-hidden="true">
                ((•))
              </span>
            </div>
            <div className="feed-summary">
              <strong>{reports.length}</strong>
              <span>ACTIVE COMMUNITY REPORTS</span>
              <small>UPDATED JUST NOW</small>
            </div>
            <div className="feed-list">
              {reports.slice(0, 5).map((report) => (
                <FeedRow
                  report={report}
                  active={activeId === report.id}
                  key={report.id}
                  onSelect={() => setActiveId(report.id)}
                />
              ))}
            </div>
            <button className="view-all" onClick={() => setActiveView("trending")} type="button">
              VIEW ALL REPORTS <span>→</span>
            </button>
            <div className="feed-footer">
              <span>PEOPLE &gt; POWER</span>
              <small>PUBLIC PRESENCE. PUBLIC RECORD.</small>
              <i className="barcode" />
            </div>
          </aside>
        </section>
      )}

      {activeView === "trending" && (
        <section className="content-page trending-page">
          <div className="section-heading">
            <p className="kicker">LIVE / CITY DESK</p>
            <h1>WHAT&apos;S<br />GOING DOWN.</h1>
            <p>Fast-moving community reports, grouped by place and event.</p>
          </div>
          <article className="event-card">
            <div className="event-topline">
              <span>LIVE EVENT</span>
              <b>● 247 FOLLOWING</b>
            </div>
            <h2>CENTRAL DELHI — LIVE</h2>
            <p className="event-dek">
              Publicly observable police activity and verified field updates in one timeline.
            </p>
            <div className="event-stats">
              <span><strong>17</strong> reports / 1h</span>
              <span><strong>6</strong> witnesses</span>
              <span><strong>3</strong> media files</span>
            </div>
            <button onClick={() => setActiveView("map")} type="button">
              OPEN LIVE MAP →
            </button>
          </article>
          <div className="trend-grid">
            {reports.map((report, index) => (
              <article className={`trend-card ${report.kind}`} key={report.id}>
                <span>0{index + 1} / FIELD NOTE</span>
                <h3>{report.type}</h3>
                <p>{report.location}</p>
                <small>{report.detail}</small>
                <b>{report.age} AGO</b>
              </article>
            ))}
          </div>
        </section>
      )}

      {activeView === "rights" && (
        <section className="content-page rights-page">
          <div className="rights-hero">
            <p className="kicker">SAFETY BEFORE CONTENT</p>
            <h1>KNOW YOUR RIGHTS.<br />KNOW YOUR LIMITS.</h1>
            <p>
              A practical safety hub for documenting public events without escalating danger.
              This prototype provides general information, not legal advice.
            </p>
          </div>
          <div className="rights-grid">
            <article>
              <span>01</span>
              <h2>KEEP YOUR DISTANCE</h2>
              <p>Document only from a safe public position. Never follow or interfere with an operation.</p>
            </article>
            <article className="red">
              <span>02</span>
              <h2>PROTECT PEOPLE</h2>
              <p>Avoid publishing civilian faces, licence plates, private addresses, or identifying details.</p>
            </article>
            <article>
              <span>03</span>
              <h2>STATE WHAT YOU SAW</h2>
              <p>Separate direct observation from opinion. Add approximate time and context.</p>
            </article>
            <article>
              <span>04</span>
              <h2>GET TO SAFETY</h2>
              <p>If there is immediate danger, leave the area and contact appropriate emergency help.</p>
            </article>
          </div>
          <div className="policy-strip">
            NO DOXXING · NO THREATS · NO TACTICAL TRACKING · NO REWARDS FOR CONFRONTATION
          </div>
        </section>
      )}

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <button onClick={() => setActiveView("map")} type="button">
          <span>⌖</span>Nearby
        </button>
        <button onClick={() => setActiveView("trending")} type="button">
          <span>↗</span>Trending
        </button>
        <button className="mobile-report" onClick={() => setShowReport(true)} type="button">
          <span>+</span>Report
        </button>
        <button onClick={() => setActiveView("map")} type="button">
          <span>◎</span>Map
        </button>
        <button onClick={() => setShowSignIn(true)} type="button">
          <span>●</span>Profile
        </button>
      </nav>

      {showReport && <ReportModal onClose={() => setShowReport(false)} onSubmit={addReport} />}
      {showSignIn && <SignInModal onClose={() => setShowSignIn(false)} />}
    </main>
  );
}
