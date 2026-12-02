
import { useState, useEffect } from "react";

import {
  LayoutDashboard,
  ChartNoAxesCombined,
  FileCheck,
  Database,
  ShieldCheck,
  Bell,
  Search,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Send
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from "recharts";

import "./App.css";

// Deployed Render Backend URL
const API_BASE = "https://ai-response-validator.onrender.com";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Evaluation Studio", icon: FileCheck },
  { name: "Dataset & Knowledge Base", icon: Database }
];

const verdictColors = [
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6"
];

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [referenceAnswer, setReferenceAnswer] = useState("");

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [analytics, setAnalytics] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);

  // Load analytics from deployed backend
  async function loadAnalytics() {
    try {
      const response = await fetch(
        `${API_BASE}/api/analytics`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load analytics."
        );
      }

      setAnalytics(data);

    } catch (err) {
      console.error("Analytics error:", err);

    } finally {
      setDashboardLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  // Evaluate AI response
  async function evaluateResponse() {
    if (!question.trim() || !answer.trim()) {
      setError("Please enter both question and AI answer.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `${API_BASE}/api/evaluate`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            question,
            answer,
            referenceAnswer
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Evaluation failed."
        );
      }

      setResult(data.result);

      await loadAnalytics();

    } catch (err) {
      setError(
        err.message || "Unable to connect to backend."
      );

    } finally {
      setLoading(false);
    }
  }

  // Dashboard
  function Dashboard() {
    const liveVerdictData = (
      analytics?.verdicts ?? []
    ).map((item, index) => ({
      ...item,
      color: verdictColors[index]
    }));

    const trendData = (
      analytics?.trend ?? []
    ).map((item) => ({
      name: item.date,
      accuracy: (item.accuracy ?? 0) * 10
    }));

    return (
      <>
        <div className="welcome">
          <div>
            <p className="eyebrow">OVERVIEW</p>
            <h1>Dashboard</h1>
            <p>
              Monitor AI response quality and validation performance.
            </p>
          </div>

          <div className="live-status">
            <span className="status-dot"></span>
            System overview
          </div>
        </div>

        {/* Dashboard Statistics */}
        <div className="stats-grid">
          <StatCard
            icon={FileCheck}
            label="Total Evaluations"
            value={analytics?.stats?.totalEvaluations ?? 0}
            note="Saved evaluations"
          />

          <StatCard
            icon={Activity}
            label="Average Accuracy"
            value={`${(
              (analytics?.stats?.averageAccuracy ?? 0) * 10
            ).toFixed(0)}%`}
            note="Average score"
          />

          <StatCard
            icon={AlertTriangle}
            label="Hallucination Risk"
            value={`${(
              (analytics?.stats?.averageHallucinationRisk ?? 0) * 10
            ).toFixed(0)}%`}
            note="Average risk score"
          />

          <StatCard
            icon={CheckCircle}
            label="Correct Responses"
            value={analytics?.stats?.correctCount ?? 0}
            note="Correct verdicts"
          />
        </div>

        {/* Dashboard Charts */}
        <div className="dashboard-grid">

          {/* Evaluation-wise Accuracy Chart */}
          <div className="panel chart-panel">
            <div className="panel-heading">
              <div>
                <h3>Accuracy Overview</h3>
                <p>Accuracy for each saved evaluation</p>
              </div>

              <span className="tag">Live Data</span>
            </div>

            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient
                    id="accuracyGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#8b5cf6"
                      stopOpacity={0.35}
                    />

                    <stop
                      offset="95%"
                      stopColor="#8b5cf6"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#27334b"
                />

                <XAxis
                  dataKey="name"
                  stroke="#8390a8"
                />

                <YAxis
                  stroke="#8390a8"
                  domain={[0, 100]}
                />

                <Tooltip
                  formatter={(value) => [
                    `${Number(value).toFixed(0)}%`,
                    "Accuracy"
                  ]}
                  contentStyle={{
                    background: "#151e32",
                    border: "1px solid #35415a",
                    borderRadius: "10px"
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#9b7bff"
                  strokeWidth={2}
                  fill="url(#accuracyGradient)"
                  activeDot={{ r: 6 }}
                />
              </AreaChart>
            </ResponsiveContainer>

            {trendData.length === 0 && (
              <p className="muted">
                No accuracy data available yet.
              </p>
            )}
          </div>

          {/* Verdict Distribution */}
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h3>Verdict Distribution</h3>
                <p>Actual evaluation results</p>
              </div>
            </div>

            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={liveVerdictData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={58}
                  outerRadius={85}
                  paddingAngle={4}
                >
                  {liveVerdictData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}
                </Pie>

                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="legend">
              {liveVerdictData.map((item) => (
                <span key={item.name}>
                  <i
                    style={{
                      background: item.color
                    }}
                  ></i>
                  {item.name}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Evaluations */}
        <div className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Evaluations</h3>
              <p>
                Review your latest AI response evaluations.
              </p>
            </div>

            <span className="tag">
              {analytics?.stats?.totalEvaluations ?? 0} Total
            </span>
          </div>

          {dashboardLoading ? (
            <div className="empty-state">
              <Activity size={30} />
              <p>Loading evaluations...</p>
            </div>

          ) : !analytics?.recent?.length ? (
            <div className="empty-state">
              <Clock size={30} />
              <p>No evaluations yet</p>
              <span>
                Go to Evaluation Studio to run your first test.
              </span>
            </div>

          ) : (
            <div className="recent-list">
              {analytics.recent.map((item) => {
                const verdictClass = item.verdict
                  .toLowerCase()
                  .replaceAll(" ", "-");

                return (
                  <div
                    className="recent-item"
                    key={item.id}
                  >
                    <div className="recent-main">
                      <div className="recent-number">
                        #{item.id}
                      </div>

                      <div className="recent-details">
                        <strong>{item.question}</strong>

                        <span>
                          <Clock size={13} />
                          {item.created_at
                            ? new Date(
                                item.created_at.replace(" ", "T") + "Z"
                              ).toLocaleDateString("en-IN")
                            : "Date unavailable"}
                        </span>
                      </div>
                    </div>

                    <div className="recent-meta">
                      <span
                        className={`verdict-badge ${verdictClass}`}
                      >
                        {item.verdict}
                      </span>

                      <div className="recent-score">
                        <strong>{item.accuracy}/10</strong>
                        <span>Accuracy</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </>
    );
  }

  // Analytics
  function Analytics() {
    const stats = analytics?.stats ?? {};

    const trendData = (
      analytics?.trend ?? []
    ).map((item) => ({
      name: item.date,
      accuracy: (item.accuracy ?? 0) * 10
    }));

    return (
      <>
        <div className="welcome">
          <div>
            <p className="eyebrow">PERFORMANCE</p>
            <h1>Analytics</h1>
            <p>
              Explore response quality and validation trends.
            </p>
          </div>
        </div>

        <div className="stats-grid">
          <StatCard
            icon={Activity}
            label="Average Accuracy"
            value={`${((stats.averageAccuracy ?? 0) * 10).toFixed(0)}%`}
            note="From saved evaluations"
          />

          <StatCard
            icon={AlertTriangle}
            label="Average Risk"
            value={`${(
              (stats.averageHallucinationRisk ?? 0) * 10
            ).toFixed(0)}%`}
            note="From saved evaluations"
          />

          <StatCard
            icon={CheckCircle}
            label="Correct"
            value={stats.correctCount ?? 0}
            note="Correct verdicts"
          />

          <StatCard
            icon={FileCheck}
            label="Evaluated"
            value={stats.totalEvaluations ?? 0}
            note="Total records"
          />
        </div>

        <div className="panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>Accuracy Trend</h3>
              <p>Accuracy for each saved evaluation</p>
            </div>

            <span className="tag">Live Data</span>
          </div>

          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={trendData}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#27334b"
              />

              <XAxis
                dataKey="name"
                stroke="#8390a8"
              />

              <YAxis
                stroke="#8390a8"
                domain={[0, 100]}
              />

              <Tooltip
                formatter={(value) => [
                  `${Number(value).toFixed(0)}%`,
                  "Accuracy"
                ]}
              />

              <Area
                type="monotone"
                dataKey="accuracy"
                stroke="#8b5cf6"
                strokeWidth={2}
                fill="#8b5cf6"
                fillOpacity={0.2}
              />
            </AreaChart>
          </ResponsiveContainer>

          {trendData.length === 0 && (
            <p className="muted">
              Complete an evaluation to see your accuracy trend.
            </p>
          )}
        </div>
      </>
    );
  }

  // Evaluation Studio
  function Evaluation() {
    return (
      <>
        <div className="welcome">
          <div>
            <p className="eyebrow">AI QUALITY CONTROL</p>
            <h1>Evaluation Studio</h1>
            <p>
              Validate AI-generated answers against HDFC ERGO policy evidence.
            </p>
          </div>
        </div>

        <div className="evaluation-grid">
          <div className="panel evaluation-form">
            <h3>Evaluate an AI Response</h3>

            <p className="muted">
              Enter a question and the AI-generated response.
            </p>

            <label>Question</label>

            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Example: What is the waiting period for pre-existing diseases?"
            />

            <label>AI Generated Answer</label>

            <textarea
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Enter the AI-generated answer here..."
            />

            <label>Reference Answer (Optional)</label>

            <textarea
              className="small-textarea"
              value={referenceAnswer}
              onChange={(e) => setReferenceAnswer(e.target.value)}
              placeholder="Enter a reference answer if available..."
            />

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <button
              className="primary-btn"
              onClick={evaluateResponse}
              disabled={loading}
            >
              {loading ? (
                "Evaluating..."
              ) : (
                <>
                  <Send size={17} />
                  Evaluate Response
                </>
              )}
            </button>
          </div>

          <div className="panel result-panel">
            <h3>Evaluation Results</h3>

            <p className="muted">
              Groq-powered evidence-based assessment.
            </p>

            {!result && !loading && (
              <div className="empty-state result-empty">
                <ShieldCheck size={38} />
                <p>Ready to validate</p>
                <span>
                  Your evaluation scores will appear here.
                </span>
              </div>
            )}

            {loading && (
              <div className="empty-state">
                <Activity size={32} />
                <p>Analyzing response...</p>
              </div>
            )}

            {result && (
              <>
                <div className="verdict">
                  <span>VERDICT</span>
                  <h2>{result.verdict}</h2>
                </div>

                <div className="score-grid">
                  <Score
                    label="Accuracy"
                    value={result.accuracy}
                  />

                  <Score
                    label="Relevance"
                    value={result.relevance}
                  />

                  <Score
                    label="Completeness"
                    value={result.completeness}
                  />

                  <Score
                    label="Hallucination Risk"
                    value={result.hallucinationRisk}
                  />
                </div>

                <div className="explanation">
                  <h4>AI Explanation</h4>
                  <p>{result.explanation}</p>
                </div>

                <div className="explanation">
                  <h4>Retrieved Policy Evidence</h4>
                  <p>{result.evidence}</p>
                </div>
              </>
            )}
          </div>
        </div>
      </>
    );
  }

  // Dataset & Knowledge Base
  function Dataset() {
    return (
      <>
        <div className="welcome">
          <div>
            <p className="eyebrow">DOCUMENT MANAGEMENT</p>
            <h1>Dataset & Knowledge Base</h1>
            <p>
              Manage the policy document used for evidence-based evaluation.
            </p>
          </div>
        </div>

        <div className="panel document-card">
          <div className="document-icon">
            <FileText size={32} />
          </div>

          <div className="document-info">
            <h3>HDFC ERGO iCan Essential</h3>
            <p>Policy wording · PDF · 27 pages</p>

            <span className="document-status">
              <i></i> Available locally
            </span>
          </div>

          <span className="tag">PDF</span>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div>
              <h3>Knowledge Base</h3>
              <p>
                Policy document is connected to the backend PDF search service.
              </p>
            </div>
          </div>

          <div className="knowledge-info">
            <ShieldCheck size={25} />

            <div>
              <strong>Evidence retrieval enabled</strong>
              <p>
                Relevant policy text is retrieved when an evaluation is submitted.
              </p>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Main Layout
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h2>Validator AI</h2>
            <span>INTELLIGENT VALIDATION</span>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activePage === item.name ? "active" : ""
                }`}
                onClick={() => setActivePage(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-security">
            <ShieldCheck size={19} />

            <div>
              <strong>Evidence-based AI</strong>
              <span>Groq + PDF Knowledge</span>
            </div>
          </div>

          <p>Validator AI · 2026</p>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> {activePage}
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <Search size={16} />
              <span>AI Response Validator</span>
            </div>

            <button className="icon-btn">
              <Bell size={19} />
            </button>

            <div className="avatar">G</div>
          </div>
        </header>

        <div className="page-content">
          {activePage === "Dashboard" && <Dashboard />}

          {activePage === "Analytics" && <Analytics />}

          {activePage === "Evaluation Studio" && <Evaluation />}

          {activePage === "Dataset & Knowledge Base" && <Dataset />}
        </div>
      </main>
    </div>
  );
}

// Statistics Card
function StatCard({ icon: Icon, label, value, note }) {
  return (
    <div className="panel stat-card">
      <div className="stat-top">
        <span>{label}</span>

        <div className="stat-icon">
          <Icon size={19} />
        </div>
      </div>

      <h2>{value}</h2>
      <p>{note}</p>
    </div>
  );
}

// Evaluation Score
function Score({ label, value }) {
  const score = Math.max(
    0,
    Math.min(10, Number(value) || 0)
  );

  return (
    <div className="score-card">
      <span>{label}</span>
      <strong>{score}/10</strong>

      <div className="score-track">
        <div
          style={{
            width: `${score * 10}%`
          }}
        />
      </div>
    </div>
  );
}

export default App;
