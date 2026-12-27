
import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  Activity,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock3,
  Code2,
  Plus,
  RefreshCw,
  Rocket,
  Trash2,
  X,
} from "lucide-react";

import {
  GET_RELEASES,
  CREATE_RELEASE,
  UPDATE_RELEASE,
  DELETE_RELEASE,
} from "./graphql/operations";

const statusStyles = {
  PLANNED: "planned",
  ONGOING: "ongoing",
  DONE: "done",
};

function formatDate(date) {
  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function App() {
  const [selectedId, setSelectedId] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newInfo, setNewInfo] = useState("");
  const [editingInfo, setEditingInfo] = useState(false);
  const [infoDraft, setInfoDraft] = useState("");

  const { data, loading, error, refetch } = useQuery(GET_RELEASES);

  const [createRelease, { loading: creating }] = useMutation(
    CREATE_RELEASE,
    { onCompleted: (result) => {
        setSelectedId(result.createRelease.id);
        setShowCreate(false);
        setNewName("");
        setNewDate("");
        setNewInfo("");
      },
      onError: (err) => alert(err.message),
      refetchQueries: [{ query: GET_RELEASES }],
    }
  );

  const [updateRelease] = useMutation(UPDATE_RELEASE, {
    refetchQueries: [{ query: GET_RELEASES }],
    onError: (err) => alert(err.message),
  });

  const [deleteRelease] = useMutation(DELETE_RELEASE, {
    refetchQueries: [{ query: GET_RELEASES }],
    onCompleted: () => setSelectedId(null),
    onError: (err) => alert(err.message),
  });

  const releases = data?.releases || [];
  const selected =
    releases.find((release) => release.id === selectedId) || releases[0];

  const completedCount = (release) => release.completedSteps.length;

  const handleCreate = (event) => {
    event.preventDefault();

    if (!newName.trim() || !newDate) return;

    createRelease({
      variables: {
        name: newName.trim(),
        date: new Date(newDate).toISOString(),
        additionalInfo: newInfo.trim() || null,
      },
    });
  };

  const toggleStep = (stepId) => {
    if (!selected) return;

    const current = selected.completedSteps;
    const next = current.includes(stepId)
      ? current.filter((id) => id !== stepId)
      : [...current, stepId];

    updateRelease({
      variables: {
        id: selected.id,
        completedSteps: next,
      },
    });
  };

  const saveInfo = () => {
    updateRelease({
      variables: {
        id: selected.id,
        additionalInfo: infoDraft,
      },
    });
    setEditingInfo(false);
  };

  const handleDelete = () => {
    if (
      selected &&
      window.confirm(`Delete "${selected.name}" permanently?`)
    ) {
      deleteRelease({ variables: { id: selected.id } });
    }
  };

  const totalDone = releases.filter((r) => r.status === "DONE").length;
  const totalOngoing = releases.filter((r) => r.status === "ONGOING").length;
  const totalPlanned = releases.filter((r) => r.status === "PLANNED").length;

  if (loading) {
    return <div className="loading-screen">Loading ReleaseCheck...</div>;
  }

  if (error) {
    return (
      <div className="loading-screen error-screen">
        <h2>Unable to connect to ReleaseCheck API</h2>
        <p>{error.message}</p>
        <button className="primary-button" onClick={() => refetch()}>
          <RefreshCw size={16} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Rocket size={21} /></div>
          <span>Release<span className="brand-accent">Check</span></span>
        </div>

        <div className="sidebar-label">WORKSPACE</div>
        <button className="nav-item active">
          <ClipboardCheck size={18} /> Releases
        </button>

        <div className="sidebar-bottom">
          <div className="sidebar-avatar">RC</div>
          <div>
            <strong>Release Manager</strong>
            <span>Workspace</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace / Releases</div>
            <h1>Release management</h1>
            <p>Track, manage and monitor your release checklists.</p>
          </div>
          <button className="primary-button" onClick={() => setShowCreate(true)}>
            <Plus size={17} /> New release
          </button>
        </header>

        <section className="stats-grid">
          <StatCard icon={<Activity />} label="Total releases" value={releases.length} />
          <StatCard icon={<Clock3 />} label="Planned" value={totalPlanned} />
          <StatCard icon={<RefreshCw />} label="Ongoing" value={totalOngoing} />
          <StatCard icon={<CheckCircle2 />} label="Completed" value={totalDone} />
        </section>

        <section className="workspace-grid">
          <div className="release-panel">
            <div className="panel-heading">
              <div>
                <h2>All releases</h2>
                <p>{releases.length} releases in your workspace</p>
              </div>
              <button className="icon-button" onClick={() => refetch()} title="Refresh">
                <RefreshCw size={17} />
              </button>
            </div>

            {releases.length === 0 ? (
              <div className="empty-state">
                <Rocket size={30} />
                <h3>No releases yet</h3>
                <p>Create your first release to get started.</p>
                <button className="primary-button" onClick={() => setShowCreate(true)}>
                  <Plus size={16} /> Create release
                </button>
              </div>
            ) : (
              <div className="release-list">
                {releases.map((release) => (
                  <button
                    key={release.id}
                    className={`release-item ${selected?.id === release.id ? "selected" : ""}`}
                    onClick={() => {
                      setSelectedId(release.id);
                      setEditingInfo(false);
                    }}
                  >
                    <div className="release-item-top">
                      <strong>{release.name}</strong>
                      <span className={`status-badge ${statusStyles[release.status]}`}>
                        {release.status}
                      </span>
                    </div>
                    <div className="release-date">
                      <CalendarDays size={14} /> {formatDate(release.date)}
                    </div>
                    <div className="mini-progress">
                      <div className="progress-track">
                        <div style={{ width: `${release.progress}%` }} />
                      </div>
                      <span>{release.progress}%</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail-panel">
            {selected ? (
              <>
                <div className="detail-heading">
                  <div>
                    <span className="eyebrow">RELEASE DETAILS</span>
                    <h2>{selected.name}</h2>
                    <div className="release-date detail-date">
                      <CalendarDays size={14} /> {formatDate(selected.date)}
                    </div>
                  </div>
                  <button className="delete-button" onClick={handleDelete} title="Delete release">
                    <Trash2 size={17} />
                  </button>
                </div>

                <div className="progress-card">
                  <div className="progress-card-top">
                    <div>
                      <span className="eyebrow">OVERALL PROGRESS</span>
                      <div className="progress-number">{selected.progress}%</div>
                    </div>
                    <span className={`status-badge ${statusStyles[selected.status]}`}>
                      {selected.status}
                    </span>
                  </div>
                  <div className="large-progress">
                    <div style={{ width: `${selected.progress}%` }} />
                  </div>
                  <div className="progress-caption">
                    {completedCount(selected)} of {selected.steps.length} steps completed
                  </div>
                </div>

                <div className="checklist-heading">
                  <div>
                    <h3>Release checklist</h3>
                    <p>Complete each step to ship your release.</p>
                  </div>
                  <span className="step-count">
                    {completedCount(selected)}/{selected.steps.length}
                  </span>
                </div>

                <div className="checklist">
                  {selected.steps.map((step, index) => (
                    <button
                      key={step.id}
                      className={`checklist-item ${step.completed ? "completed" : ""}`}
                      onClick={() => toggleStep(step.id)}
                    >
                      <span className="step-number">
                        {step.completed ? <Check size={15} /> : index + 1}
                      </span>
                      <span className="step-title">{step.title}</span>
                      {step.completed ? (
                        <CheckCircle2 className="step-check" size={18} />
                      ) : (
                        <Circle className="step-circle" size={18} />
                      )}
                    </button>
                  ))}
                </div>

                <div className="info-section">
                  <div className="info-heading">
                    <div>
                      <h3>Additional information</h3>
                      <p>Notes and release-specific details.</p>
                    </div>
                    {!editingInfo && (
                      <button
                        className="text-button"
                        onClick={() => {
                          setInfoDraft(selected.additionalInfo || "");
                          setEditingInfo(true);
                        }}
                      >
                        Edit
                      </button>
                    )}
                  </div>

                  {editingInfo ? (
                    <div className="info-editor">
                      <textarea
                        value={infoDraft}
                        onChange={(e) => setInfoDraft(e.target.value)}
                        placeholder="Add release notes..."
                        rows={3}
                      />
                      <div className="editor-actions">
                        <button className="secondary-button" onClick={() => setEditingInfo(false)}>
                          Cancel
                        </button>
                        <button className="primary-button small-button" onClick={saveInfo}>
                          Save changes
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="info-content">
                      {selected.additionalInfo || "No additional information provided."}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="empty-detail">
                <Code2 size={36} />
                <h3>Select a release</h3>
                <p>Choose a release from the list to view its checklist.</p>
              </div>
            )}
          </div>
        </section>
      </main>

      {showCreate && (
        <div className="modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setShowCreate(false);
        }}>
          <form className="modal" onSubmit={handleCreate}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">NEW WORKSPACE ITEM</span>
                <h2>Create a release</h2>
              </div>
              <button type="button" className="icon-button" onClick={() => setShowCreate(false)}>
                <X size={19} />
              </button>
            </div>

            <label>
              Release name <span>*</span>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Version 2.0"
                required
              />
            </label>

            <label>
              Release date and time <span>*</span>
              <input
                type="datetime-local"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                required
              />
            </label>

            <label>
              Additional information
              <textarea
                value={newInfo}
                onChange={(e) => setNewInfo(e.target.value)}
                placeholder="Optional release notes..."
                rows={3}
              />
            </label>

            <div className="modal-actions">
              <button type="button" className="secondary-button" onClick={() => setShowCreate(false)}>
                Cancel
              </button>
              <button className="primary-button" disabled={creating}>
                {creating ? "Creating..." : <><Plus size={16} /> Create release</>}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

export default App;
