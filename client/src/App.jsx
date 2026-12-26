
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clipboard,
  Clock3,
  FileText,
  FlaskConical,
  Gauge,
  History,
  Lightbulb,
  LoaderCircle,
  Menu,
  Plus,
  Search,
  Sparkles,
  Trash2,
  WandSparkles,
  UserRound,
  X,
  Zap
} from "lucide-react";

const categories = [
  "General",
  "Coding",
  "Cybersecurity",
  "Education",
  "Research",
  "Business",
  "Content Creation",
  "Writing"
];

const STORAGE_KEY = "promptlab-history-v2";

const scoreDimensions = [
  { key: "clarity", label: "Clarity" },
  { key: "specificity", label: "Specificity" },
  { key: "context", label: "Context" },
  { key: "constraints", label: "Constraints" },
  { key: "expectedOutput", label: "Expected output" }
];

const templates = [
  {
    id: "react-component",
    title: "Build a React component",
    category: "Coding",
    description: "Create a reusable and maintainable React component.",
    goal: "Generate a reusable React component",
    audience: "React developers",
    tone: "Technical and detailed",
    prompt: "Act as a senior React developer. Create a reusable React component for [describe the component]. Use functional components and hooks. Make the code clean, accessible, responsive, and easy to maintain. Explain how to use the component and provide any necessary supporting code."
  },
  {
    id: "debug-code",
    title: "Debug my code",
    category: "Coding",
    description: "Find bugs and explain how to fix them.",
    goal: "Find and fix programming errors",
    audience: "Beginner developers",
    tone: "Simple and beginner-friendly",
    prompt: "Act as an experienced software engineer. Analyze the following code, identify its bugs, explain why they happen, and provide a corrected version. Explain the solution step by step without unnecessarily changing the original structure. Code: [paste your code here]."
  },
  {
    id: "build-api",
    title: "Design a backend API",
    category: "Coding",
    description: "Plan routes, validation, and backend architecture.",
    goal: "Design a backend API",
    audience: "Backend developers",
    tone: "Technical and detailed",
    prompt: "Act as a senior backend engineer. Design a REST API for [describe the application]. Include endpoints, HTTP methods, request and response examples, validation rules, error handling, authentication requirements, and a suggested project structure. Explain important design decisions."
  },
  {
    id: "cybersecurity-plan",
    title: "Cybersecurity learning plan",
    category: "Cybersecurity",
    description: "Create a structured defensive cybersecurity roadmap.",
    goal: "Learn cybersecurity",
    audience: "Beginner cybersecurity students",
    tone: "Simple and beginner-friendly",
    prompt: "Act as a cybersecurity instructor. Create a structured learning roadmap for a complete beginner. Cover networking, operating systems, Linux, web security, security fundamentals, and defensive security practices. Include practical exercises using legal and authorized labs. Explain prerequisites and how to measure progress."
  },
  {
    id: "explain-topic",
    title: "Explain a difficult topic",
    category: "Education",
    description: "Understand a complicated subject from its foundations.",
    goal: "Understand a difficult topic",
    audience: "Students and beginners",
    tone: "Simple and beginner-friendly",
    prompt: "Act as a patient teacher. Explain [topic] starting from the absolute basics. Define every important term, use simple real-life examples, and explain one idea at a time. Do not assume I already understand advanced concepts. Finish with a short practice exercise."
  },
  {
    id: "study-plan",
    title: "Create a study plan",
    category: "Education",
    description: "Build a realistic and organized study schedule.",
    goal: "Create a study schedule",
    audience: "Students",
    tone: "Clear and professional",
    prompt: "Act as an expert academic planner. Create a realistic study plan for [subject or exam]. My available study time is [time]. Divide the material into manageable sessions, include revision and practice, and provide measurable daily goals. Avoid unrealistic workloads."
  },
  {
    id: "research-report",
    title: "Write a research report",
    category: "Research",
    description: "Organize research into a detailed report.",
    goal: "Produce a research report",
    audience: "Researchers and students",
    tone: "Technical and detailed",
    prompt: "Act as a research assistant. Prepare a structured research report about [topic]. Include the research question, background, key findings, evidence, limitations, and conclusion. Distinguish verified facts from interpretations. Do not invent sources or citations."
  },
  {
    id: "compare-options",
    title: "Compare technologies",
    category: "Research",
    description: "Compare tools using clear evaluation criteria.",
    goal: "Compare different technologies",
    audience: "Technical decision makers",
    tone: "Technical and detailed",
    prompt: "Act as a technology research analyst. Compare [option A] and [option B] for [use case]. Evaluate performance, cost, complexity, scalability, learning curve, advantages, and disadvantages. Present the comparison in a table and provide a reasoned conclusion."
  },
  {
    id: "business-plan",
    title: "Create a business plan",
    category: "Business",
    description: "Turn a business idea into an actionable plan.",
    goal: "Develop a business plan",
    audience: "Startup founders",
    tone: "Clear and professional",
    prompt: "Act as a startup business strategist. Develop a practical business plan for [business idea]. Cover the target market, customer problem, proposed solution, competitors, revenue model, costs, risks, and launch strategy. Clearly label assumptions that need validation."
  },
  {
    id: "social-content",
    title: "Create social media content",
    category: "Content Creation",
    description: "Generate engaging content for a specific audience.",
    goal: "Create social media content",
    audience: "Content creators",
    tone: "Creative and engaging",
    prompt: "Act as a professional content strategist. Create [type of content] for [platform] about [topic]. The target audience is [audience]. Use an engaging opening, clear structure, appropriate language, and a relevant call to action. Avoid generic or exaggerated claims."
  },
  {
    id: "article",
    title: "Write an informative article",
    category: "Writing",
    description: "Create a clear, well-structured article.",
    goal: "Write an informative article",
    audience: "General readers",
    tone: "Clear and professional",
    prompt: "Act as an experienced writer. Write an informative article about [topic] for [target audience]. Start with an engaging introduction, organize the main ideas into logical sections, use examples where helpful, and finish with a useful conclusion. Keep the writing clear and original."
  }
];

const starterPrompts = [
  {
    title: "Build a React component",
    category: "Coding",
    prompt: "Create a reusable React component for a user profile card."
  },
  {
    title: "Explain a difficult topic",
    category: "Education",
    prompt: "Explain how the internet works to a beginner."
  },
  {
    title: "Research a subject",
    category: "Research",
    prompt: "Research the advantages and disadvantages of renewable energy."
  }
];

function readHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function App() {
  const [prompt, setPrompt] = useState("");
  const [category, setCategory] = useState("General");
  const [goal, setGoal] = useState("Improve my prompt");
  const [audience, setAudience] = useState("");
  const [tone, setTone] = useState("Clear and professional");

  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(readHistory);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const [activeTab, setActiveTab] = useState("workspace");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [templateSearch, setTemplateSearch] = useState("");
  const [templateCategory, setTemplateCategory] = useState("All");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  const wordCount = useMemo(() => {
    return prompt.trim() ? prompt.trim().split(/\s+/).length : 0;
  }, [prompt]);

  const filteredTemplates = useMemo(() => {
    return templates.filter(item => {
      const matchesCategory =
        templateCategory === "All" || item.category === templateCategory;

      const search = templateSearch.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search);

      return matchesCategory && matchesSearch;
    });
  }, [templateSearch, templateCategory]);

  async function optimizePrompt(event) {
    event.preventDefault();

    setError("");
    setResult(null);

    if (prompt.trim().length < 5) {
      setError("Write a little more before optimizing your prompt.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/optimize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt,
          category,
          goal,
          audience,
          tone
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setResult(data);

      const entry = {
        id: crypto.randomUUID(),
        originalPrompt: prompt,
        improvedPrompt: data.improvedPrompt,
        category,
        score: data.score,
        analysis: data.analysis || null,
        summary: data.summary || "",
        strengths: data.strengths || [],
        improvements: data.improvements || [],
        createdAt: new Date().toISOString()
      };

      setHistory(previous => [entry, ...previous].slice(0, 50));

    } catch (err) {
      setError(err.message || "Could not optimize your prompt.");
    } finally {
      setLoading(false);
    }
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setError("Clipboard access failed. Select and copy the text manually.");
    }
  }

  function useTemplate(item) {
    setPrompt(item.prompt);
    setCategory(item.category);
    setGoal(item.goal);
    setAudience(item.audience);
    setTone(item.tone);
    setResult(null);
    setError("");
    setActiveTab("workspace");
    setMobileMenu(false);
  }

  function loadHistory(item) {
    setPrompt(item.originalPrompt);
    setCategory(item.category || "General");
    setResult({
      improvedPrompt: item.improvedPrompt,
      score: item.score,
      analysis: item.analysis || null,
      summary: item.summary || "Loaded from your prompt history.",
      strengths: item.strengths || [],
      improvements: item.improvements || [],
      model: "Saved result"
    });

    setActiveTab("workspace");
    setMobileMenu(false);
  }

  function deleteHistory(id) {
    setHistory(previous => previous.filter(item => item.id !== id));
  }

  function clearWorkspace() {
    setPrompt("");
    setResult(null);
    setError("");
    setGoal("Improve my prompt");
    setAudience("");
    setCategory("General");
    setTone("Clear and professional");
  }

  function changeTab(tab) {
    setActiveTab(tab);
    setMobileMenu(false);
    setError("");
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <WandSparkles size={21} />
          </div>
          <span>
            prompt<span className="brand-light">lab</span>
          </span>
          <button
            className="icon-button mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={19} />
          </button>
        </div>

        <button
          className={`nav-item ${activeTab === "workspace" ? "active" : ""}`}
          onClick={() => changeTab("workspace")}
        >
          <FlaskConical size={18} />
          Workspace
        </button>

        <button
          className={`nav-item ${activeTab === "templates" ? "active" : ""}`}
          onClick={() => changeTab("templates")}
        >
          <BookOpen size={18} />
          Template library
        </button>

        <button
          className={`nav-item ${activeTab === "history" ? "active" : ""}`}
          onClick={() => changeTab("history")}
        >
          <History size={18} />
          Prompt history
          <span className="nav-count">{history.length}</span>
        </button>

        <button
          className={`nav-item ${activeTab === "about" ? "active" : ""}`}
          onClick={() => changeTab("about")}
        >
          <UserRound size={18} />
          About me
        </button>

        <div className="sidebar-divider" />

        <div className="sidebar-label">QUICK START</div>

        {starterPrompts.map(item => (
          <button
            key={item.title}
            className="starter-item"
            onClick={() => {
              setPrompt(item.prompt);
              setCategory(item.category);
              setResult(null);
              changeTab("workspace");
            }}
          >
            <span className="starter-dot" />
            {item.title}
          </button>
        ))}

        <div className="sidebar-bottom">
          <div className="free-card">
            <div className="free-icon">
              <Zap size={16} />
            </div>
            <div>
              <strong>Powered by Groq</strong>
              <span>AI prompt analysis and optimization</span>
            </div>
          </div>

          <div className="profile-row">
            <div className="avatar">P</div>
            <div>
              <strong>Personal workspace</strong>
              <span>Local browser storage</span>
            </div>
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="mobile-backdrop"
          onClick={() => setMobileMenu(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu-button"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <div className="breadcrumb">
              PromptLab <span>/</span>
              <strong>
                {activeTab === "history"
                  ? "Prompt history"
                  : activeTab === "templates"
                    ? "Template library"
                    : activeTab === "about"
                      ? "About me"
                      : "Prompt workspace"}
              </strong>
            </div>
          </div>

          <div className="topbar-right">
            <span className="status-pill">
              <span className="status-dot" />
              AI engine ready
            </span>
            <div className="top-avatar">P</div>
          </div>
        </header>

        {activeTab === "templates" ? (
          <div className="page-content">
            <section className="page-heading">
              <div>
                <div className="eyebrow">
                  <BookOpen size={14} />
                  PROMPT COLLECTION
                </div>
                <h1>
                  Prompt <span>templates.</span>
                </h1>
                <p>
                  Start with a professional template and customize it for your task.
                </p>
              </div>
            </section>

            <div className="template-toolbar">
              <div className="template-search-wrap">
                <Search size={17} />
                <input
                  className="template-search"
                  value={templateSearch}
                  onChange={e => setTemplateSearch(e.target.value)}
                  placeholder="Search templates..."
                />
              </div>

              <select
                className="select-field template-filter"
                value={templateCategory}
                onChange={e => setTemplateCategory(e.target.value)}
              >
                <option value="All">All categories</option>
                {categories.map(item => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="template-grid">
              {filteredTemplates.length > 0 ? (
                filteredTemplates.map(item => (
                  <article className="panel template-card" key={item.id}>
                    <div className="template-card-top">
                      <span className="category-tag">{item.category}</span>
                      <div className="template-icon">
                        <FileText size={17} />
                      </div>
                    </div>

                    <h3>{item.title}</h3>
                    <p>{item.description}</p>

                    <button
                      className="template-use"
                      onClick={() => useTemplate(item)}
                    >
                      Use template
                      <ArrowRight size={15} />
                    </button>
                  </article>
                ))
              ) : (
                <div className="panel template-empty">
                  <Search size={25} />
                  <h3>No templates found</h3>
                  <p>Try another search or category.</p>
                </div>
              )}
            </div>

            <footer className="page-footer">
              <span>PromptLab <span className="footer-dot">·</span> Template library</span>
              <span>{filteredTemplates.length} templates available</span>
            </footer>
          </div>
        ) : activeTab === "history" ? (
          <div className="page-content history-page">
            <section className="page-heading">
              <div>
                <div className="eyebrow">
                  <Clock3 size={14} />
                  YOUR SAVED WORK
                </div>
                <h1>
                  Prompt <span>history.</span>
                </h1>
                <p>Revisit and reuse prompts you've optimized.</p>
              </div>

              {history.length > 0 && (
                <button
                  className="clear-history-button"
                  onClick={() => {
                    if (window.confirm("Delete all saved prompt history?")) {
                      setHistory([]);
                    }
                  }}
                >
                  <Trash2 size={16} />
                  Clear history
                </button>
              )}
            </section>

            {history.length === 0 ? (
              <div className="panel history-empty">
                <History size={32} />
                <h3>No saved prompts yet</h3>
                <p>Optimized prompts will show up here automatically.</p>
                <button
                  className="optimize-button compact"
                  onClick={() => changeTab("workspace")}
                >
                  Go to workspace <ArrowRight size={16} />
                </button>
              </div>
            ) : (
              <div className="history-list">
                {history.map(item => (
                  <article className="panel history-card" key={item.id}>
                    <div className="history-card-top">
                      <span className="category-tag">{item.category}</span>
                      <span className="history-date">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <h3>
                      {item.originalPrompt.slice(0, 110)}
                      {item.originalPrompt.length > 110 ? "..." : ""}
                    </h3>

                    <p>
                      {item.improvedPrompt.slice(0, 180)}
                      {item.improvedPrompt.length > 180 ? "..." : ""}
                    </p>

                    <div className="history-actions">
                      <button onClick={() => loadHistory(item)}>
                        Open prompt <ArrowRight size={15} />
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => deleteHistory(item.id)}
                        aria-label="Delete prompt"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === "about" ? (
          <div className="page-content about-page">
            <section className="about-hero panel">
              <div className="about-avatar">D</div>
              <div className="about-hero-copy">
                <div className="eyebrow">
                  <UserRound size={14} />
                  THE DEVELOPER BEHIND PROMPTLAB
                </div>
                <h1>
                  Hello, I'm a <span>developer (Hyper).</span>
                </h1>
                <p>
                  I'm a young developer passionate about web development, AI,
                  and building useful software. You can call me Hyper!
                </p>
                <div className="about-status">
                  <span className="status-dot" />
                  Learning, building, and improving
                </div>
              </div>
            </section>

            <section className="about-section">
              <div className="about-section-heading">
                <div className="eyebrow">
                  <Sparkles size={14} />
                  WHAT I'M INTERESTED IN
                </div>
                <h2>Curiosity turns into projects.</h2>
                <p>
                  I enjoy exploring technology and turning ideas into practical
                  things people can use.
                </p>
              </div>

              <div className="about-interest-grid">
                <article className="panel about-interest-card">
                  <div className="about-interest-icon purple">
                    <FlaskConical size={20} />
                  </div>
                  <h3>Web development</h3>
                  <p>
                    Building websites and applications, learning how the
                    frontend and backend work together.
                  </p>
                </article>

                <article className="panel about-interest-card">
                  <div className="about-interest-icon blue">
                    <Sparkles size={20} />
                  </div>
                  <h3>Artificial intelligence</h3>
                  <p>
                    Exploring AI tools and ways to make software more useful
                    and capable.
                  </p>
                </article>

                <article className="panel about-interest-card">
                  <div className="about-interest-icon green">
                    <Lightbulb size={20} />
                  </div>
                  <h3>Building products</h3>
                  <p>
                    Taking an idea, experimenting with it, and improving it
                    through real projects.
                  </p>
                </article>
              </div>
            </section>

            <section className="about-lower-grid">
              <article className="panel about-project-card">
                <div className="eyebrow">
                  <Zap size={14} />
                  A PROJECT I'M BUILDING
                </div>
                <h2>Prompt<span>Lab.</span></h2>
                <p>
                  PromptLab helps turn rough AI instructions into clearer,
                  more structured prompts. It is one of my projects for
                  learning, experimenting, and building useful software.
                </p>
                <button
                  className="about-project-button"
                  onClick={() => changeTab("workspace")}
                >
                  Explore PromptLab <ArrowRight size={16} />
                </button>
              </article>

              <article className="panel about-principles-card">
                <div className="eyebrow">
                  <Lightbulb size={14} />
                  MY APPROACH
                </div>
                <h2>Learn. Build. Experiment. Improve.</h2>
                <p>
                  I believe the best way to grow as a developer is to keep
                  learning, make things, test ideas, and improve with every
                  project.
                </p>
              </article>
            </section>

            <footer className="page-footer">
              <span>PromptLab <span className="footer-dot">·</span> About the developer</span>
              <span>Built with curiosity <span className="footer-dot">✦</span></span>
            </footer>
          </div>
        ) : (
          <div className="page-content">
            <section className="page-heading">
              <div>
                <div className="eyebrow">
                  <Sparkles size={14} />
                  YOUR AI WORKSPACE
                </div>
                <h1>
                  Make every prompt <span>count.</span>
                </h1>
                <p>
                  Analyze your instructions and turn rough ideas into professional prompts.
                </p>
              </div>

              <button className="new-prompt-button" onClick={clearWorkspace}>
                <Plus size={17} />
                New prompt
              </button>
            </section>

            <div className="workspace-grid">
              <section className="panel editor-panel">
                <div className="panel-heading">
                  <div className="panel-title">
                    <div className="panel-icon purple">
                      <FileText size={17} />
                    </div>
                    <div>
                      <h2>Prompt editor</h2>
                      <p>Start with your raw idea</p>
                    </div>
                  </div>
                  <span className="step-label">STEP 01</span>
                </div>

                <form onSubmit={optimizePrompt}>
                  <label className="field-label" htmlFor="category">
                    PROMPT CATEGORY
                  </label>

                  <select
                    id="category"
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="select-field"
                  >
                    {categories.map(item => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>

                  <label className="field-label prompt-label" htmlFor="prompt">
                    YOUR ORIGINAL PROMPT
                  </label>

                  <textarea
                    id="prompt"
                    className="prompt-input"
                    placeholder="What do you want the AI to do? Write your idea here..."
                    value={prompt}
                    onChange={e => setPrompt(e.target.value)}
                    maxLength={8000}
                  />

                  <div className="input-meta">
                    <span>{wordCount} words</span>
                    <span>{prompt.length}/8,000 characters</span>
                  </div>

                  <div className="optional-fields">
                    <div className="field-group">
                      <label className="field-label" htmlFor="goal">
                        WHAT IS YOUR GOAL?
                      </label>
                      <input
                        id="goal"
                        className="text-field"
                        value={goal}
                        onChange={e => setGoal(e.target.value)}
                        placeholder="e.g. Generate a working app"
                      />
                    </div>

                    <div className="field-group">
                      <label className="field-label" htmlFor="audience">
                        TARGET AUDIENCE <span className="optional">(OPTIONAL)</span>
                      </label>
                      <input
                        id="audience"
                        className="text-field"
                        value={audience}
                        onChange={e => setAudience(e.target.value)}
                        placeholder="e.g. Beginner developers"
                      />
                    </div>

                    <div className="field-group">
                      <label className="field-label" htmlFor="tone">
                        PREFERRED TONE
                      </label>
                      <select
                        id="tone"
                        className="select-field"
                        value={tone}
                        onChange={e => setTone(e.target.value)}
                      >
                        <option>Clear and professional</option>
                        <option>Friendly and conversational</option>
                        <option>Technical and detailed</option>
                        <option>Simple and beginner-friendly</option>
                        <option>Creative and engaging</option>
                      </select>
                    </div>
                  </div>

                  {error && (
                    <div className="error-message">
                      <X size={16} />
                      {error}
                    </div>
                  )}

                  <button className="optimize-button" type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <LoaderCircle className="spin" size={18} />
                        Analyzing and improving...
                      </>
                    ) : (
                      <>
                        <Sparkles size={18} />
                        Analyze and improve
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>

                  <p className="secure-note">
                    <Zap size={13} />
                    Your API key stays on your backend server.
                  </p>
                </form>
              </section>

              <section className="panel result-panel">
                <div className="panel-heading">
                  <div className="panel-title">
                    <div className="panel-icon green">
                      <WandSparkles size={17} />
                    </div>
                    <div>
                      <h2>Analysis and result</h2>
                      <p>Your prompt evaluation and improved version</p>
                    </div>
                  </div>
                  <span className="step-label">STEP 02</span>
                </div>

                {!result && !loading ? (
                  <div className="empty-result">
                    <div className="empty-art">
                      <div className="art-orbit orbit-one" />
                      <div className="art-orbit orbit-two" />
                      <div className="art-center">
                        <Sparkles size={29} />
                      </div>
                      <div className="art-star star-one">✦</div>
                      <div className="art-star star-two">✧</div>
                    </div>

                    <h3>Your analysis will appear here</h3>
                    <p>
                      Submit a prompt to receive a quality score, detailed analysis,
                      and a professionally improved version.
                    </p>

                    <div className="empty-tip">
                      <Lightbulb size={16} />
                      <span>
                        <strong>Pro tip:</strong> Include your goal, audience,
                        and important constraints.
                      </span>
                    </div>
                  </div>
                ) : loading ? (
                  <div className="loading-result">
                    <div className="loading-orb">
                      <LoaderCircle size={30} className="spin" />
                    </div>
                    <h3>Analyzing your prompt</h3>
                    <p>
                      Groq is evaluating your instructions and creating an improved version.
                    </p>
                    <div className="loading-track">
                      <span />
                    </div>
                  </div>
                ) : (
                  <div className="result-content">
                    <div className="result-topline">
                      <span className="success-tag">
                        <Check size={13} />
                        ANALYSIS COMPLETE
                      </span>

                      <span className="score-tag">
                        Original score{" "}
                        <strong>{result.score ?? "—"}/100</strong>
                      </span>
                    </div>

                    <div className="result-summary">
                      {result.summary}
                    </div>

                    {result.analysis && (
                      <div className="analyzer-card">
                        <div className="analyzer-header">
                          <h3>
                            <Gauge size={16} />
                            Prompt quality analysis
                          </h3>
                          <span>5 dimensions</span>
                        </div>

                        {scoreDimensions.map(item => {
                          const score = Math.max(
                            0,
                            Math.min(100, Number(result.analysis[item.key]) || 0)
                          );

                          return (
                            <div className="score-row" key={item.key}>
                              <div className="score-label">
                                <span>{item.label}</span>
                                <strong>{score}/100</strong>
                              </div>

                              <div className="score-track">
                                <div
                                  className="score-fill"
                                  style={{ width: `${score}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {Array.isArray(result.strengths) && result.strengths.length > 0 && (
                      <div className="analysis-list">
                        <h4>
                          <Check size={15} />
                          Existing strengths
                        </h4>

                        {result.strengths.map((item, index) => (
                          <div className="analysis-item" key={index}>
                            <Check size={14} />
                            {item}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="improved-box">
                      <div className="improved-box-heading">
                        <span>PROFESSIONALLY IMPROVED PROMPT</span>

                        <button
                          type="button"
                          className="copy-button"
                          onClick={() => copyText(result.improvedPrompt)}
                        >
                          {copied ? <Check size={14} /> : <Clipboard size={14} />}
                          {copied ? "Copied" : "Copy"}
                        </button>
                      </div>

                      <pre>{result.improvedPrompt}</pre>
                    </div>

                    {result.improvements?.length > 0 && (
                      <div className="analysis-list">
                        <h4>
                          <Lightbulb size={15} />
                          What was improved
                        </h4>

                        {result.improvements.map((item, index) => (
                          <div className="analysis-item" key={index}>
                            <Check size={14} />
                            {item}
                          </div>
                        ))}
                      </div>
                    )}

                    <button
                      className="use-prompt-button"
                      onClick={() => setPrompt(result.improvedPrompt)}
                    >
                      <Check size={16} />
                      Use improved prompt as original
                    </button>

                    <div className="model-note">
                      Model: {result.model || "Groq"}
                    </div>
                  </div>
                )}
              </section>
            </div>

            <footer className="page-footer">
              <span>
                PromptLab <span className="footer-dot">·</span> Built for better AI interactions
              </span>
              <span>
                <span className="footer-dot">●</span> Local-first workspace
              </span>
            </footer>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
