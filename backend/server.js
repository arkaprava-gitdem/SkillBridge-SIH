import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, "data", "db.json");

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "skillbridge-demo-secret-change-me";

app.use(cors());
app.use(express.json());

function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
}

function writeDB(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function publicUser(user) {
  const { password, ...safe } = user;
  return safe;
}

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) return res.status(401).json({ message: "Login required" });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Session expired. Please login again." });
  }
}

function roleOnly(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission for this action." });
    }
    next();
  };
}

app.get("/api/health", (_, res) => {
  res.json({ ok: true, service: "SkillBridge API" });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const db = readDB();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === String(email || "").toLowerCase() && u.password === password
  );

  if (!user) return res.status(401).json({ message: "Invalid email or password." });

  const token = jwt.sign(
    { id: user.id, name: user.name, role: user.role, email: user.email },
    JWT_SECRET,
    { expiresIn: "8h" }
  );

  res.json({ token, user: publicUser(user) });
});

app.get("/api/me", auth, (req, res) => {
  const db = readDB();
  const user = db.users.find((u) => u.id === req.user.id);
  res.json({ user: publicUser(user) });
});

app.get("/api/opportunities", auth, (req, res) => {
  const db = readDB();
  const q = String(req.query.q || "").toLowerCase();
  const type = String(req.query.type || "All");

  let items = db.opportunities.filter((o) => {
    const haystack = [o.title, o.company, o.location, o.description, ...o.skills]
      .join(" ")
      .toLowerCase();

    const matchesQuery = !q || haystack.includes(q);
    const matchesType = type === "All" || o.type === type;
    return matchesQuery && matchesType;
  });

  res.json({ opportunities: items });
});

app.get("/api/recommendations", auth, roleOnly("student"), (req, res) => {
  const db = readDB();
  const user = db.users.find((u) => u.id === req.user.id);
  const userSkills = new Set((user.skills || []).map((s) => s.toLowerCase()));

  const scored = db.opportunities.map((o) => {
    const matched = o.skills.filter((s) => userSkills.has(s.toLowerCase()));
    const score = Math.round((matched.length / Math.max(o.skills.length, 1)) * 100);
    return { ...o, matchScore: score, matchedSkills: matched };
  });

  scored.sort((a, b) => b.matchScore - a.matchScore);
  res.json({ recommendations: scored.slice(0, 4) });
});

app.post("/api/opportunities/:id/apply", auth, roleOnly("student"), (req, res) => {
  const db = readDB();
  const opportunity = db.opportunities.find((o) => o.id === req.params.id);

  if (!opportunity) return res.status(404).json({ message: "Opportunity not found." });

  const already = db.applications.find(
    (a) => a.userId === req.user.id && a.opportunityId === opportunity.id
  );

  if (already) return res.status(409).json({ message: "You already applied to this opportunity." });

  const application = {
    id: `a${Date.now()}`,
    userId: req.user.id,
    opportunityId: opportunity.id,
    status: "Applied",
    appliedOn: new Date().toISOString().slice(0, 10)
  };

  db.applications.push(application);
  opportunity.applications += 1;
  writeDB(db);

  res.status(201).json({ application });
});

app.get("/api/applications", auth, (req, res) => {
  const db = readDB();
  const mine = db.applications
    .filter((a) => a.userId === req.user.id)
    .map((a) => {
      const opportunity = db.opportunities.find((o) => o.id === a.opportunityId);
      return { ...a, opportunity };
    });

  res.json({ applications: mine });
});

app.post("/api/assessments", auth, roleOnly("student"), (req, res) => {
  const { answers = {} } = req.body;
  const db = readDB();

  const categories = {
    Programming: ["programming", "coding"],
    "Data Structures": ["dsa", "algorithms"],
    "Web Development": ["web", "frontend"],
    Communication: ["communication", "presentation"],
    "Problem Solving": ["problemSolving", "logic"]
  };

  const scores = {};
  for (const [category, keys] of Object.entries(categories)) {
    const values = keys.map((k) => Number(answers[k] || 0));
    scores[category] = Math.min(100, Math.round(values.reduce((a, b) => a + b, 0) / values.length));
  }

  const record = {
    id: `assess-${Date.now()}`,
    userId: req.user.id,
    scores,
    createdAt: new Date().toISOString()
  };

  db.assessments.push(record);

  const user = db.users.find((u) => u.id === req.user.id);
  user.skillScores = scores;
  user.skills = Object.entries(scores)
    .filter(([, score]) => score >= 60)
    .map(([skill]) => skill);

  writeDB(db);

  res.json({ assessment: record, user: publicUser(user) });
});

app.post("/api/opportunities", auth, roleOnly("industry", "admin"), (req, res) => {
  const { type, title, company, location, mode, stipend, skills, description } = req.body;

  if (!title || !company || !skills?.length) {
    return res.status(400).json({ message: "Title, company and at least one skill are required." });
  }

  const db = readDB();
  const opportunity = {
    id: `o${Date.now()}`,
    type: type || "Internship",
    title,
    company,
    location: location || "India",
    mode: mode || "Hybrid",
    stipend: stipend || "Not specified",
    skills,
    description: description || "",
    posted: "Just now",
    applications: 0
  };

  db.opportunities.unshift(opportunity);
  writeDB(db);

  res.status(201).json({ opportunity });
});

app.get("/api/dashboard/institution", auth, roleOnly("admin", "faculty"), (req, res) => {
  const db = readDB();

  const students = db.users.filter((u) => u.role === "student");
  const applications = db.applications;
  const placedStatuses = new Set(["Selected", "Joined"]);

  const skillDemand = {};
  for (const opportunity of db.opportunities) {
    for (const skill of opportunity.skills) {
      skillDemand[skill] = (skillDemand[skill] || 0) + 1;
    }
  }

  res.json({
    stats: {
      students: students.length,
      activeOpportunities: db.opportunities.length,
      applications: applications.length,
      selected: applications.filter((a) => placedStatuses.has(a.status)).length
    },
    skillDemand: Object.entries(skillDemand)
      .map(([skill, demand]) => ({ skill, demand }))
      .sort((a, b) => b.demand - a.demand)
      .slice(0, 8)
  });
});

app.listen(PORT, () => {
  console.log(`SkillBridge API running on http://localhost:${PORT}`);
});
