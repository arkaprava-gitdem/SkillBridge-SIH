import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight, Award, BarChart3, BriefcaseBusiness, Building2, CheckCircle2,
  ChevronRight, GraduationCap, LayoutDashboard, LogOut, Menu, Search,
  ShieldCheck, Sparkles, Target, UserRound, Users, X, Zap
} from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import api from "./api";

const DEMOS = {
  student: { email: "student@demo.com", password: "student123" },
  industry: { email: "industry@demo.com", password: "industry123" },
  faculty: { email: "faculty@demo.com", password: "faculty123" },
  admin: { email: "admin@demo.com", password: "admin123" }
};

function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("skillbridge_user") || "null"));
  const [page, setPage] = useState("dashboard");
  const [loginOpen, setLoginOpen] = useState(!user);
  const [mobileOpen, setMobileOpen] = useState(false);

  function login(data) {
    localStorage.setItem("skillbridge_token", data.token);
    localStorage.setItem("skillbridge_user", JSON.stringify(data.user));
    setUser(data.user);
    setLoginOpen(false);
    setPage("dashboard");
  }

  function logout() {
    localStorage.clear();
    setUser(null);
    setLoginOpen(true);
  }

  if (!user) return <LoginModal onLogin={login} />;

  return (
    <div className="app-shell">
      <Sidebar user={user} page={page} setPage={setPage} logout={logout} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <main className="main">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(true)}><Menu size={21}/></button>
          <div>
            <div className="eyebrow">SKILLBRIDGE • SIH 26044</div>
            <h1>{page === "dashboard" ? "Good to see you" : pageTitle(page)}</h1>
          </div>
          <div className="top-actions">
            <span className="role-chip">{user.role}</span>
            <div className="avatar">{user.name?.charAt(0)}</div>
          </div>
        </header>

        {page === "dashboard" && <Dashboard user={user} go={setPage} />}
        {page === "opportunities" && <Opportunities user={user} />}
        {page === "assessment" && <Assessment user={user} onUserChange={setUser} />}
        {page === "applications" && <Applications />}
        {page === "portfolio" && <Portfolio user={user} />}
        {page === "post" && <PostOpportunity />}
        {page === "analytics" && <Analytics />}
      </main>
    </div>
  );
}

function pageTitle(page) {
  return {
    opportunities: "Opportunities",
    assessment: "Skill Assessment",
    applications: "My Applications",
    portfolio: "Digital Portfolio",
    post: "Post an Opportunity",
    analytics: "Institution Analytics"
  }[page] || "Dashboard";
}

function Sidebar({ user, page, setPage, logout, mobileOpen, setMobileOpen }) {
  const studentItems = [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["opportunities", "Opportunities", BriefcaseBusiness],
    ["assessment", "Skill Assessment", Target],
    ["applications", "Applications", CheckCircle2],
    ["portfolio", "My Portfolio", Award]
  ];

  const industryItems = [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["opportunities", "Talent / Opportunities", Users],
    ["post", "Post Opportunity", BriefcaseBusiness]
  ];

  const facultyItems = [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["opportunities", "Industry Programs", Building2],
    ["analytics", "Analytics", BarChart3]
  ];

  const adminItems = [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["opportunities", "Opportunities", BriefcaseBusiness],
    ["analytics", "Institution Analytics", BarChart3],
    ["portfolio", "Student Profiles", Users]
  ];

  const items = user.role === "student" ? studentItems : user.role === "industry" ? industryItems : user.role === "faculty" ? facultyItems : adminItems;

  return (
    <>
      {mobileOpen && <div className="overlay" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Sparkles size={20}/></div>
          <div><strong>SkillBridge</strong><span>Academia × Industry</span></div>
          <button className="icon-btn close-mobile" onClick={() => setMobileOpen(false)}><X size={19}/></button>
        </div>

        <div className="profile-mini">
          <div className="avatar big">{user.name?.charAt(0)}</div>
          <div><strong>{user.name}</strong><span>{user.college || user.company || "Platform user"}</span></div>
        </div>

        <nav>
          <small>WORKSPACE</small>
          {items.map(([key, label, Icon]) => (
            <button key={key} className={page === key ? "nav-item active" : "nav-item"} onClick={() => {setPage(key);setMobileOpen(false)}}>
              <Icon size={18}/><span>{label}</span><ChevronRight className="nav-arrow" size={15}/>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="secure-note"><ShieldCheck size={17}/><span>Secure role-based portal</span></div>
          <button className="logout" onClick={logout}><LogOut size={17}/> Sign out</button>
        </div>
      </aside>
    </>
  );
}

function LoginModal({ onLogin }) {
  const [role, setRole] = useState("student");
  const [email, setEmail] = useState(DEMOS.student.email);
  const [password, setPassword] = useState(DEMOS.student.password);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function selectRole(r) {
    setRole(r);
    setEmail(DEMOS[r].email);
    setPassword(DEMOS[r].password);
  }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/auth/login", { email, password });
      onLogin(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not login.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-visual">
        <div className="login-orb orb-a"/><div className="login-orb orb-b"/>
        <div className="login-copy">
          <div className="logo-pill"><Sparkles size={17}/> SIH 2026 • Problem 26044</div>
          <h1>Turn skills into<br/><span>opportunities.</span></h1>
          <p>A unified platform connecting students, academicians, institutions and industry through intelligent skill mapping.</p>
          <div className="feature-row"><CheckCircle2/> Skill gap analysis <CheckCircle2/> Smart matching <CheckCircle2/> Career portfolio</div>
        </div>
      </div>
      <div className="login-card-wrap">
        <form className="login-card" onSubmit={submit}>
          <div className="mobile-brand"><Sparkles size={22}/><strong>SkillBridge</strong></div>
          <div className="eyebrow">WELCOME BACK</div>
          <h2>Sign in to your workspace</h2>
          <p className="muted">Choose a demo role to explore the platform.</p>

          <div className="role-tabs">
            {Object.keys(DEMOS).map(r => <button type="button" className={role === r ? "selected" : ""} key={r} onClick={() => selectRole(r)}>{r}</button>)}
          </div>

          <label>Email<input value={email} onChange={e=>setEmail(e.target.value)} /></label>
          <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} /></label>
          {error && <div className="error">{error}</div>}
          <button className="primary-btn full" disabled={loading}>{loading ? "Signing in..." : "Enter dashboard"} <ArrowRight size={18}/></button>
          <p className="tiny">Demo accounts are preconfigured for the SIH prototype.</p>
        </form>
      </div>
    </div>
  );
}

function Dashboard({ user, go }) {
  if (user.role === "student") return <StudentDashboard user={user} go={go}/>;
  if (user.role === "industry") return <IndustryDashboard user={user} go={go}/>;
  return <InstitutionDashboard user={user} go={go}/>;
}

function StudentDashboard({ user, go }) {
  const [recs, setRecs] = useState([]);
  useEffect(() => { api.get("/recommendations").then(r => setRecs(r.data.recommendations)).catch(()=>{}); }, []);

  const avg = Math.round(Object.values(user.skillScores || {}).reduce((a,b)=>a+b,0) / Math.max(Object.values(user.skillScores || {}).length,1));

  return (
    <div className="content">
      <section className="hero-card">
        <div>
          <div className="hero-label"><Zap size={15}/> CAREER READINESS</div>
          <h2>Your profile is <span>{avg}%</span> aligned with current opportunities.</h2>
          <p>Complete your assessment and keep your portfolio updated to improve matching.</p>
          <button className="light-btn" onClick={() => go("assessment")}>Improve my profile <ArrowRight size={17}/></button>
        </div>
        <div className="score-ring"><div><strong>{avg}%</strong><span>match</span></div></div>
      </section>

      <div className="stat-grid">
        <Stat icon={Target} label="Skill score" value={`${avg}%`} note="Overall readiness"/>
        <Stat icon={BriefcaseBusiness} label="Matches" value={recs.length} note="Recommended for you"/>
        <Stat icon={Award} label="Certificates" value={user.certifications?.length || 0} note="Verified credentials"/>
        <Stat icon={CheckCircle2} label="Projects" value={user.projects?.length || 0} note="Portfolio projects"/>
      </div>

      <section className="section-head"><div><h3>Recommended for you</h3><p>Opportunities ranked by skill compatibility.</p></div><button className="text-btn" onClick={()=>go("opportunities")}>View all <ArrowRight size={15}/></button></section>
      <div className="opportunity-grid">{recs.map(o => <OpportunityCard key={o.id} item={o} />)}</div>

      <section className="section-head"><div><h3>Skill snapshot</h3><p>Current strengths and areas to improve.</p></div></section>
      <div className="skill-panel">
        {Object.entries(user.skillScores || {}).map(([skill, score]) => (
          <div className="skill-row" key={skill}><div><span>{skill}</span><b>{score}%</b></div><div className="progress"><i style={{width:`${score}%`}}/></div></div>
        ))}
      </div>
    </div>
  );
}

function IndustryDashboard({ user, go }) {
  return (
    <div className="content">
      <section className="hero-card industry">
        <div>
          <div className="hero-label"><Building2 size={15}/> INDUSTRY WORKSPACE</div>
          <h2>Find the right talent for <span>{user.company}</span>.</h2>
          <p>Post opportunities with explicit skill requirements and let SkillBridge surface compatible candidates.</p>
          <button className="light-btn" onClick={()=>go("post")}>Post an opportunity <ArrowRight size={17}/></button>
        </div>
        <div className="hero-icon"><Users size={54}/></div>
      </section>
      <div className="stat-grid">
        <Stat icon={BriefcaseBusiness} label="Open opportunities" value="5" note="Across roles and programs"/>
        <Stat icon={Users} label="Candidate pool" value="1,240+" note="Student profiles"/>
        <Stat icon={Target} label="Skill filters" value="32" note="Tracked competencies"/>
        <Stat icon={Award} label="Programs" value="18" note="Training & mentorship"/>
      </div>
      <section className="section-head"><div><h3>How SkillBridge helps</h3><p>Close the academia–industry gap from one workspace.</p></div></section>
      <div className="feature-grid">
        <Feature icon={Target} title="Skill-based matching" text="Define the exact technical and soft skills required for each opening."/>
        <Feature icon={GraduationCap} title="Upskill before hiring" text="Offer workshops and learning programmes to candidates with small skill gaps."/>
        <Feature icon={Users} title="Mentorship & projects" text="Create live projects, guest lectures and mentorship pipelines."/>
      </div>
    </div>
  );
}

function InstitutionDashboard({ user, go }) {
  return (
    <div className="content">
      <section className="hero-card institution">
        <div>
          <div className="hero-label"><BarChart3 size={15}/> INSTITUTION WORKSPACE</div>
          <h2>See whether students are actually <span>placement-ready.</span></h2>
          <p>Track skill development, internships, applications and industry demand from one dashboard.</p>
          <button className="light-btn" onClick={()=>go("analytics")}>Open analytics <ArrowRight size={17}/></button>
        </div>
        <div className="hero-icon"><BarChart3 size={54}/></div>
      </section>
      <div className="stat-grid">
        <Stat icon={Users} label="Students" value="1,842" note="Profiles mapped"/>
        <Stat icon={Target} label="Assessment done" value="78%" note="Institution average"/>
        <Stat icon={BriefcaseBusiness} label="Active openings" value="126" note="Industry connected"/>
        <Stat icon={CheckCircle2} label="Applications" value="3,490" note="This academic year"/>
      </div>
      <section className="section-head"><div><h3>Platform lifecycle</h3><p>From skill assessment to placement.</p></div></section>
      <div className="lifecycle">
        {["Assess skills","Identify gaps","Recommend learning","Match internships","Track progress","Place candidates"].map((x,i)=><div key={x}><span>{String(i+1).padStart(2,"0")}</span><b>{x}</b>{i<5 && <ChevronRight/>}</div>)}
      </div>
    </div>
  );
}

function Stat({icon:Icon,label,value,note}) {
  return <div className="stat-card"><div className="stat-icon"><Icon size={19}/></div><div><span>{label}</span><strong>{value}</strong><small>{note}</small></div></div>;
}

function Feature({icon:Icon,title,text}) {
  return <div className="feature-card"><div className="feature-icon"><Icon size={20}/></div><h4>{title}</h4><p>{text}</p></div>;
}

function OpportunityCard({item}) {
  const [applied, setApplied] = useState(false);
  const [message, setMessage] = useState("");
  async function apply() {
    try {
      await api.post(`/opportunities/${item.id}/apply`);
      setApplied(true); setMessage("Application submitted");
    } catch (e) {
      setMessage(e.response?.data?.message || "Could not apply");
    }
  }
  return (
    <article className="op-card">
      <div className="op-top"><span className={`type-pill ${item.type.toLowerCase().replace(" ","-")}`}>{item.type}</span><span className="posted">{item.posted}</span></div>
      <h4>{item.title}</h4><div className="company"><Building2 size={15}/>{item.company}</div>
      <p>{item.description}</p>
      <div className="tags">{item.skills.map(s=><span key={s}>{s}</span>)}</div>
      {item.matchScore != null && <div className="match"><span>Skill match</span><b>{item.matchScore}%</b></div>}
      <div className="op-bottom"><span>{item.location} • {item.mode}</span><button className="apply-btn" onClick={apply} disabled={applied}>{applied ? "Applied ✓" : "Apply"}</button></div>
      {message && <small className="success-text">{message}</small>}
    </article>
  );
}

function Opportunities({user}) {
  const [items,setItems]=useState([]),[q,setQ]=useState(""),[type,setType]=useState("All");
  useEffect(()=>{api.get("/opportunities",{params:{q,type}}).then(r=>setItems(r.data.opportunities));},[q,type]);
  return <div className="content">
    <div className="toolbar"><div className="search"><Search size={18}/><input placeholder="Search roles, skills, companies..." value={q} onChange={e=>setQ(e.target.value)}/></div>
      <select value={type} onChange={e=>setType(e.target.value)}><option>All</option><option>Internship</option><option>Job</option><option>Workshop</option><option>Faculty FDP</option></select>
    </div>
    <div className="opportunity-grid">{items.map(o=><OpportunityCard key={o.id} item={o}/>)}</div>
    {!items.length && <Empty text="No opportunities match your search."/>}
  </div>;
}

function Assessment({user,onUserChange}) {
  const [answers,setAnswers]=useState({programming:70,coding:70,dsa:55,algorithms:55,web:70,frontend:65,communication:80,presentation:80,problemSolving:75,logic:75});
  const [done,setDone]=useState(false);
  function set(k,v){setAnswers(a=>({...a,[k]:Number(v)}));}
  async function submit(){
    const {data}=await api.post("/assessments",{answers});
    localStorage.setItem("skillbridge_user",JSON.stringify(data.user));
    onUserChange(data.user); setDone(true);
  }
  const questions=[
    ["programming","How comfortable are you writing programs?"],
    ["dsa","How comfortable are you with arrays, stacks, queues and algorithms?"],
    ["web","How comfortable are you building web interfaces?"],
    ["communication","How confidently can you explain technical ideas?"],
    ["problemSolving","How well do you break an unfamiliar problem into steps?"]
  ];
  return <div className="content narrow">
    <div className="assessment-head"><div className="feature-icon large"><Target/></div><div><h2>5-minute skill assessment</h2><p>Rate yourself honestly. The platform converts your answers into a profile used for opportunity matching.</p></div></div>
    {questions.map(([k,q],i)=><div className="question" key={k}><div><span>0{i+1}</span><h4>{q}</h4></div><input type="range" min="0" max="100" value={answers[k]} onChange={e=>set(k,e.target.value)}/><b>{answers[k]}%</b></div>)}
    <button className="primary-btn" onClick={submit}>Save assessment <CheckCircle2 size={18}/></button>
    {done && <div className="success-banner"><CheckCircle2/> Profile updated. Recommendations will now use your new skill scores.</div>}
  </div>
}

function Applications() {
  const [items,setItems]=useState([]);
  useEffect(()=>{api.get("/applications").then(r=>setItems(r.data.applications));},[]);
  return <div className="content">
    <div className="section-head"><div><h3>Application tracker</h3><p>One place to follow every opportunity.</p></div></div>
    <div className="application-list">{items.map(a=><div className="application-row" key={a.id}><div className="company-avatar">{a.opportunity?.company?.charAt(0)}</div><div><strong>{a.opportunity?.title}</strong><span>{a.opportunity?.company} • {a.opportunity?.location}</span></div><span className="status">{a.status}</span><small>{a.appliedOn}</small></div>)}</div>
    {!items.length && <Empty text="No applications yet. Explore opportunities to get started."/>}
  </div>;
}

function Portfolio({user}) {
  return <div className="content">
    <section className="portfolio-head"><div className="portfolio-avatar">{user.name?.charAt(0)}</div><div><div className="eyebrow">VERIFIED DIGITAL PORTFOLIO</div><h2>{user.name}</h2><p>{user.college || "Student"} • {user.role}</p></div><button className="secondary-btn">Edit profile</button></section>
    <div className="portfolio-grid">
      <div className="panel"><h3>Skills</h3><div className="tags big">{(user.skills||[]).map(s=><span key={s}>{s} <CheckCircle2 size={13}/></span>)}</div></div>
      <div className="panel"><h3>Certifications</h3>{(user.certifications||[]).map(c=><div className="list-item" key={c}><Award size={18}/><span>{c}</span><CheckCircle2 size={16}/></div>)}</div>
      <div className="panel wide"><h3>Projects & achievements</h3>{(user.projects||[]).map(p=><div className="project-item" key={p}><div className="project-icon"><Sparkles/></div><div><strong>{p}</strong><p>Project evidence can be uploaded and verified in the production version.</p></div></div>)}</div>
    </div>
  </div>;
}

function PostOpportunity() {
  const [form,setForm]=useState({type:"Internship",title:"",company:"TechNova Labs",location:"Kolkata",mode:"Hybrid",stipend:"₹12,000/month",skills:"React, JavaScript, Git",description:""});
  const [msg,setMsg]=useState("");
  function update(k,v){setForm(f=>({...f,[k]:v}));}
  async function submit(e){e.preventDefault();try{await api.post("/opportunities",{...form,skills:form.skills.split(",").map(s=>s.trim()).filter(Boolean)});setMsg("Opportunity published successfully.");setForm(f=>({...f,title:"",description:""}));}catch(e){setMsg(e.response?.data?.message||"Could not publish.");}}
  return <div className="content narrow"><form className="form-card" onSubmit={submit}><div className="eyebrow">INDUSTRY PUBLISHING</div><h2>Post an opportunity</h2><p className="muted">Define skills clearly so the matching engine can find relevant candidates.</p>
    <div className="form-grid"><label>Type<select value={form.type} onChange={e=>update("type",e.target.value)}><option>Internship</option><option>Job</option><option>Workshop</option><option>Faculty FDP</option></select></label><label>Title<input required value={form.title} onChange={e=>update("title",e.target.value)} placeholder="e.g. Full Stack Intern"/></label></div>
    <div className="form-grid"><label>Company<input required value={form.company} onChange={e=>update("company",e.target.value)}/></label><label>Location<input value={form.location} onChange={e=>update("location",e.target.value)}/></label></div>
    <div className="form-grid"><label>Mode<select value={form.mode} onChange={e=>update("mode",e.target.value)}><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label><label>Stipend / CTC<input value={form.stipend} onChange={e=>update("stipend",e.target.value)}/></label></div>
    <label>Required skills <input required value={form.skills} onChange={e=>update("skills",e.target.value)} placeholder="React, SQL, Python"/></label>
    <label>Description<textarea rows="5" value={form.description} onChange={e=>update("description",e.target.value)} placeholder="Describe the work and expectations..."/></label>
    <button className="primary-btn">Publish opportunity <ArrowRight size={18}/></button>{msg&&<div className="success-banner"><CheckCircle2/>{msg}</div>}
  </form></div>;
}

function Analytics() {
  const [data,setData]=useState(null);
  useEffect(()=>{api.get("/dashboard/institution").then(r=>setData(r.data)).catch(()=>{});},[]);
  if(!data) return <div className="content"><div className="loading">Loading analytics...</div></div>;
  return <div className="content">
    <div className="stat-grid"><Stat icon={Users} label="Students" value={data.stats.students} note="Mapped profiles"/><Stat icon={BriefcaseBusiness} label="Openings" value={data.stats.activeOpportunities} note="Across platform"/><Stat icon={Target} label="Applications" value={data.stats.applications} note="Tracked"/><Stat icon={CheckCircle2} label="Selected" value={data.stats.selected} note="Current records"/></div>
    <section className="chart-card"><div><h3>Industry skill demand</h3><p>Most requested competencies across current opportunities.</p></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.skillDemand} layout="vertical"><XAxis type="number" hide/><YAxis dataKey="skill" type="category" width={120}/><Tooltip/><Bar dataKey="demand" radius={[0,6,6,0]}/></BarChart></ResponsiveContainer></div></section>
  </div>;
}

function Empty({text}) { return <div className="empty"><Search size={24}/><h3>Nothing here yet</h3><p>{text}</p></div>; }

export default App;
