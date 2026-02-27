import { useEffect, useState } from "react";
import API from "../services/api";
import {
  PieChart,
  Pie,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from "recharts";

const COLORS = ["#3498db", "#2ecc71", "#e74c3c", "#f39c12"];

function Dashboard() {
  const [cases, setCases] = useState([]);
  const [clients, setClients] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const seedAndFetch = async () => {
      try {
        // Seed the database first
        await API.post("/seed/seed");
        
        // Then fetch all data
        const [casesRes, clientsRes, tasksRes, docsRes] = await Promise.all([
          API.get("/cases"),
          API.get("/clients"),
          API.get("/tasks"),
          API.get("/documents")
        ]);

        setCases(casesRes.data);
        setClients(clientsRes.data);
        setTasks(tasksRes.data);
        setDocuments(docsRes.data);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    seedAndFetch();
  }, []);

  if (loading) {
    return <div className="container"><div className="loading">Loading Dashboard</div></div>;
  }

  // Calculate statistics
  const totalCases = cases.length;
  const activeCases = cases.filter(c => c.status === "Ongoing").length;
  const completedTasks = tasks.filter(t => t.status === "Completed").length;
  const pendingDocuments = documents.filter(d => d.status === "Pending").length;

  // Case Status Distribution
  const caseStatusData = [
    { name: "Pending", value: cases.filter(c => c.status === "Pending").length },
    { name: "Ongoing", value: cases.filter(c => c.status === "Ongoing").length },
    { name: "Closed", value: cases.filter(c => c.status === "Closed").length }
  ];

  // Document Status Distribution
  const docStatusData = [
    { name: "Pending", value: documents.filter(d => d.status === "Pending").length },
    { name: "Reviewed", value: documents.filter(d => d.status === "Reviewed").length },
    { name: "Approved", value: documents.filter(d => d.status === "Approved").length }
  ];

  // Case Type Distribution
  const caseTypeData = cases.reduce((acc, c) => {
    const existing = acc.find(item => item.name === c.caseType);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: c.caseType, value: 1 });
    }
    return acc;
  }, []);

  // Priority Distribution
  const priorityData = cases.reduce((acc, c) => {
    const existing = acc.find(item => item.name === c.priority);
    if (existing) {
      existing.value += 1;
    } else {
      acc.push({ name: c.priority, value: 1 });
    }
    return acc;
  }, []);

  // Task Completion Rate
  const taskCompletionData = [
    { name: "Completed", value: tasks.filter(t => t.status === "Completed").length },
    { name: "Pending", value: tasks.filter(t => t.status === "Pending").length }
  ];

  return (
    <div className="container">
      <div className="card">
        <div className="card-header" style={{ borderBottom: "3px solid #3498db" }}>
          📊 Legal Tech Dashboard
          <span style={{ fontSize: "0.8rem", color: "#7f8c8d" }}>
            Last updated: {new Date().toLocaleString()}
          </span>
        </div>
      </div>

      {/* Key Statistics */}
      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-label">Total Cases</div>
          <div className="stat-value">{totalCases}</div>
          <div style={{ fontSize: "0.9rem", opacity: 0.9 }}>All Legal Cases</div>
        </div>

        <div className="stat-card success">
          <div className="stat-label">Active Cases</div>
          <div className="stat-value">{activeCases}</div>
          <div style={{ fontSize: "0.9rem", opacity: 0.9 }}>Currently Ongoing</div>
        </div>

        <div className="stat-card warning">
          <div className="stat-label">Completed Tasks</div>
          <div className="stat-value">{completedTasks}</div>
          <div style={{ fontSize: "0.9rem", opacity: 0.9 }}>Out of {tasks.length}</div>
        </div>

        <div className="stat-card danger">
          <div className="stat-label">Pending Documents</div>
          <div className="stat-value">{pendingDocuments}</div>
          <div style={{ fontSize: "0.9rem", opacity: 0.9 }}>Awaiting Review</div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Case Status Pie Chart */}
        <div className="chart-container">
          <div className="chart-title">📈 Case Status Distribution</div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={caseStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {caseStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Document Status Pie Chart */}
        <div className="chart-container">
          <div className="chart-title">📄 Document Status Distribution</div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={docStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#82ca9d"
                dataKey="value"
              >
                {docStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Case Type Bar Chart */}
        <div className="chart-container">
          <div className="chart-title">📋 Cases by Type</div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={caseTypeData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#3498db" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Priority Distribution Bar Chart */}
        <div className="chart-container">
          <div className="chart-title">🎯 Cases by Priority</div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#e74c3c" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Task Completion Rate */}
        <div className="chart-container">
          <div className="chart-title">✅ Task Completion Rate</div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={taskCompletionData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {taskCompletionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? "#2ecc71" : "#f39c12"} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Clients Overview */}
        <div className="chart-container">
          <div className="chart-title">👥 Client Statistics</div>
          <div style={{ padding: "1rem" }}>
            <div className="stat-card" style={{ marginBottom: "0.5rem" }}>
              <div className="stat-label">Total Clients</div>
              <div className="stat-value">{clients.length}</div>
            </div>
            <div style={{ marginTop: "1rem", fontSize: "0.9rem", color: "#7f8c8d" }}>
              <p>Active clients served</p>
              <p>Across all case types</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="card">
        <div className="card-header">📅 Recent Cases</div>
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Case Title</th>
                <th>Type</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Start Date</th>
              </tr>
            </thead>
            <tbody>
              {cases.slice(0, 5).map(caseItem => (
                <tr key={caseItem._id}>
                  <td style={{ fontWeight: "500" }}>{caseItem.caseTitle}</td>
                  <td>{caseItem.caseType}</td>
                  <td>
                    <span className={`badge badge-${caseItem.status.toLowerCase()}`}>
                      {caseItem.status}
                    </span>
                  </td>
                  <td>
                    <span className={`badge badge-${caseItem.priority.toLowerCase()}`}>
                      {caseItem.priority}
                    </span>
                  </td>
                  <td>{new Date(caseItem.startDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="card" style={{ marginTop: "2rem" }}>
        <div className="card-header">📊 Summary Statistics</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "1.5rem" }}>
          <div>
            <h4 style={{ color: "#3498db", marginBottom: "0.5rem" }}>Case Overview</h4>
            <p>Total Cases: <strong>{totalCases}</strong></p>
            <p>Active Cases: <strong>{activeCases}</strong></p>
            <p>Pending Cases: <strong>{cases.filter(c => c.status === "Pending").length}</strong></p>
            <p>Closed Cases: <strong>{cases.filter(c => c.status === "Closed").length}</strong></p>
          </div>
          <div>
            <h4 style={{ color: "#2ecc71", marginBottom: "0.5rem" }}>Task Status</h4>
            <p>Total Tasks: <strong>{tasks.length}</strong></p>
            <p>Completed: <strong>{completedTasks}</strong></p>
            <p>Pending: <strong>{tasks.filter(t => t.status === "Pending").length}</strong></p>
            <p>Completion Rate: <strong>{((completedTasks / tasks.length) * 100).toFixed(1)}%</strong></p>
          </div>
          <div>
            <h4 style={{ color: "#e74c3c", marginBottom: "0.5rem" }}>Document Status</h4>
            <p>Total Documents: <strong>{documents.length}</strong></p>
            <p>Approved: <strong>{documents.filter(d => d.status === "Approved").length}</strong></p>
            <p>Reviewed: <strong>{documents.filter(d => d.status === "Reviewed").length}</strong></p>
            <p>Pending: <strong>{pendingDocuments}</strong></p>
          </div>
          <div>
            <h4 style={{ color: "#f39c12", marginBottom: "0.5rem" }}>Case Distribution</h4>
            <p>Clients: <strong>{clients.length}</strong></p>
            <p>High Priority: <strong>{cases.filter(c => c.priority === "High").length}</strong></p>
            <p>Medium Priority: <strong>{cases.filter(c => c.priority === "Medium").length}</strong></p>
            <p>Low Priority: <strong>{cases.filter(c => c.priority === "Low").length}</strong></p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;