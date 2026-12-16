// Single source of truth for every section, the metadata and the JSON-LD.
// Numbers follow the résumé (public/niraj-chordia-resume.pdf).

export const site = {
  url: "https://niraj-chordia.vercel.app",
  title: "Niraj Chordia | Full Stack Engineer, React and AI, Pune",
  description:
    "Niraj Chordia is a full stack engineer and team lead in Pune building voice AI agents and multi-tenant AI platforms with React, TypeScript, Node.js, Python and AWS.",
  updated: "2026-12-16",
} as const;

export const profile = {
  name: "Niraj Chordia",
  fullName: "Niraj Rajesh Chordia",
  jobTitle: "Full Stack Engineer",
  employer: "Vsynergize AI",
  locality: "Pune",
  country: "IN",
  email: "niraj22chordia@gmail.com",
  phone: "+91-94225-71198",
  phoneHref: "tel:+919422571198",
  phoneLabel: "+91 94225 71198",
  github: "https://github.com/Niraj-22",
  githubLabel: "github.com/Niraj-22",
  linkedin: "https://www.linkedin.com/in/niraj-c-683170247",
  linkedinLabel: "linkedin.com/in/niraj-c-683170247",
  resume: "/niraj-chordia-resume.pdf",
  photo: "/niraj-chordia.jpg",
  caption:
    "I’m a full stack engineer. I build voice agents, AI tutors and the platforms they run on, and I lead a team of engineers at Vsynergize AI in Pune.",
} as const;

export type FlowNode = { id: string; label: string; col: number; row: number };
export type Flow = {
  title: string;
  caption: string;
  nodes: FlowNode[];
  edges: [string, string][];
};

// The line drawings in src/components/figures: the desk in the hero, then one a project.
export type FigureName = "desk" | "phone" | "graduate" | "dashboard" | "segments";

export type System = {
  id: string;
  name: string;
  context: string;
  summary: string;
  body: string[];
  stack: string;
  metrics: { value: string; label: string }[];
  link?: { href: string; label: string };
  figure: { name: FigureName; label: string };
  flow: Flow;
};

export const systems: System[] = [
  {
    id: "voice-contact-centre",
    name: "AI voice contact centre",
    context: "Vsynergize AI, for an enterprise client",
    summary:
      "An AI voice agent that answers customer calls and hands them to a person when it should.",
    body: [
      "I built it in about six weeks. Calls arrive over Twilio SIP into a LiveKit room, where speech to text, an LLM agent and text to speech run as one streaming loop, with interruption handling and Krisp noise cancellation.",
      "It handles more than 500 calls a day across 100+ concurrent campaigns, with tenant isolation, role-based access and a clean transfer to human agents. Reworking the pipeline cut voice startup latency by about 80%.",
    ],
    stack: "Built with Node.js, LiveKit, Twilio SIP and PostgreSQL.",
    metrics: [{ value: "500+", label: "calls a day" }, { value: "100+", label: "live campaigns" }, { value: "80%", label: "faster voice startup" }],
    figure: { name: "phone", label: "Line drawing of a desk telephone" },
    flow: {
      title: "Voice contact centre call flow",
      caption:
        "A call enters through Twilio SIP into a LiveKit room. Speech to text feeds the LLM agent, text to speech answers back into the room, and a human agent can join the same room to take over.",
      nodes: [
        { id: "human", label: "Human agent", col: 2, row: 0 },
        { id: "caller", label: "Caller", col: 0, row: 1 },
        { id: "sip", label: "Twilio SIP", col: 1, row: 1 },
        { id: "room", label: "LiveKit room", col: 2, row: 1 },
        { id: "stt", label: "Speech to text", col: 3, row: 1 },
        { id: "llm", label: "LLM agent", col: 3, row: 2 },
        { id: "tts", label: "Text to speech", col: 2, row: 2 },
      ],
      edges: [
        ["caller", "sip"],
        ["sip", "room"],
        ["room", "stt"],
        ["stt", "llm"],
        ["llm", "tts"],
        ["tts", "room"],
        ["room", "human"],
      ],
    },
  },
  {
    id: "ai-tutoring-platform",
    name: "AI tutoring platform",
    context: "Vsynergize AI, where I lead the team",
    summary: "A multi-tenant learning platform where every student gets an AI tutor.",
    body: [
      "I own its architecture: seven roles, 500+ REST endpoints and tenants kept apart at every layer. Students get AI tutor chat, quizzes and learning-gap detection, faculty get AI tools for their courses, and admins get analytics.",
      "The tutor resolves doubts around the clock using retrieval over course notes in Qdrant. The same backend powers a WhatsApp assistant on Twilio and an MCP plugin on the ChatGPT and Claude testing marketplaces. It’s backed by 2,000+ automated tests, and the demo I led won a partnership with a major institution.",
    ],
    stack: "Built with React, TypeScript, FastAPI, PostgreSQL, Qdrant and AWS.",
    metrics: [{ value: "7", label: "user roles" }, { value: "500+", label: "REST endpoints" }, { value: "2,000+", label: "automated tests" }],
    figure: { name: "graduate", label: "Line drawing of a graduation cap on a stack of books" },
    flow: {
      title: "AI tutoring platform flow",
      caption:
        "Students reach the AI tutor through a tenant-aware API. Quiz results feed learning-gap detection, and the tutor answers with an LLM grounded in course notes stored in Qdrant.",
      nodes: [
        { id: "student", label: "Student", col: 0, row: 0 },
        { id: "api", label: "Tenant API", col: 1, row: 0 },
        { id: "tutor", label: "AI tutor", col: 2, row: 0 },
        { id: "llm", label: "LLM", col: 3, row: 0 },
        { id: "quiz", label: "Quizzes", col: 1, row: 1 },
        { id: "gaps", label: "Learning gaps", col: 2, row: 1 },
        { id: "rag", label: "Qdrant notes", col: 3, row: 1 },
      ],
      edges: [
        ["student", "api"],
        ["api", "tutor"],
        ["tutor", "llm"],
        ["api", "quiz"],
        ["quiz", "gaps"],
        ["gaps", "tutor"],
        ["rag", "tutor"],
      ],
    },
  },
  {
    id: "martech",
    name: "Martech analytics dashboard",
    context: "DViO Digital",
    summary:
      "An award-winning dashboard that brings a brand’s advertising data from 20+ platforms into one place.",
    body: [
      "I integrated more than 20 APIs, including Google Ads and Meta Ads, into Snowflake through custom ETL pipelines that cut ETL costs by 90%.",
      "Insights generated with the Claude API raised engagement by 35%. Moving rendering to the server improved Core Web Vitals by 40%, alongside 25% growth in adoption.",
    ],
    stack: "Built with Next.js, React, Snowflake, REST APIs and the Anthropic Claude API.",
    metrics: [{ value: "20+", label: "ad platforms" }, { value: "90%", label: "lower ETL cost" }, { value: "35%", label: "more engagement" }],
    figure: { name: "dashboard", label: "Line drawing of a monitor showing a bar chart" },
    flow: {
      title: "Martech dashboard data flow",
      caption:
        "Ad platforms feed custom ETL jobs into Snowflake. The dashboard reads from Snowflake, and Claude turns the same data into written insights.",
      nodes: [
        { id: "google", label: "Google Ads", col: 0, row: 0 },
        { id: "meta", label: "Meta Ads", col: 0, row: 1 },
        { id: "etl", label: "ETL jobs", col: 1, row: 0.5 },
        { id: "snow", label: "Snowflake", col: 2, row: 0.5 },
        { id: "dash", label: "Dashboard", col: 3, row: 0 },
        { id: "claude", label: "Claude insights", col: 3, row: 1 },
      ],
      edges: [
        ["google", "etl"],
        ["meta", "etl"],
        ["etl", "snow"],
        ["snow", "dash"],
        ["snow", "claude"],
        ["claude", "dash"],
      ],
    },
  },
  {
    id: "clientconnect",
    name: "ClientConnect",
    context: "Personal project",
    summary: "Customer segmentation that tells a business who to contact, and with what offer.",
    body: [
      "It scores customers by recency, frequency and monetary value, then groups them with K-Means so each segment gets offers that fit. It cut response times by 35%, and access is protected with JWT and role-based permissions.",
    ],
    stack: "Built with React, Node.js, MongoDB, Python and scikit-learn.",
    metrics: [{ value: "35%", label: "faster responses" }],
    link: { href: "https://github.com/Niraj-22/clientconnect", label: "Read the source on GitHub" },
    figure: { name: "segments", label: "Line drawing of people sorted into three groups" },
    flow: {
      title: "ClientConnect segmentation flow",
      caption:
        "Order history becomes RFM scores, K-Means groups customers into segments, and each segment gets targeted offers.",
      nodes: [
        { id: "orders", label: "Orders", col: 0, row: 0 },
        { id: "rfm", label: "RFM scores", col: 1, row: 0 },
        { id: "kmeans", label: "K-Means", col: 2, row: 0 },
        { id: "segments", label: "Segments", col: 3, row: 0 },
        { id: "offers", label: "Targeted offers", col: 3, row: 1 },
      ],
      edges: [
        ["orders", "rfm"],
        ["rfm", "kmeans"],
        ["kmeans", "segments"],
        ["segments", "offers"],
      ],
    },
  },
];

export const stats = [
  { value: "500+", label: "AI calls handled a day" },
  { value: "2,000+", label: "automated tests" },
  { value: "100+", label: "live voice campaigns" },
  { value: "80%", label: "faster voice startup" },
];

export type Role = {
  company: string;
  title: string;
  start: string;
  end?: string;
  startLabel: string;
  endLabel: string;
  points: string[];
  stack?: string;
};

export const roles: Role[] = [
  {
    company: "Vsynergize AI",
    title: "Full stack developer, team lead",
    start: "2026-02",
    startLabel: "Feb 2026",
    endLabel: "now",
    points: [
      "Lead 4 to 6 engineers, 3 of them reporting to me. I own architecture, sprint priorities and code review standards, and I’m the top contributor across the engineering organisation, with 24% of all pull requests.",
      "Built a multi-tenant B2B SaaS AI tutoring platform with 7 roles and 500+ REST endpoints: AI tutor chat, quizzes, learning-gap detection and admin analytics.",
      "Shipped an AI voice contact centre that handles 500+ calls a day, in about six weeks, and cut voice startup latency by about 80%.",
      "Launched a 24/7 WhatsApp AI assistant on Twilio and an MCP plugin on the ChatGPT and Claude testing marketplaces, with usage limits and monitoring.",
      "Grew the test suite past 2,000 automated tests across pytest, Vitest and Playwright.",
    ],
    stack: "React, TypeScript, FastAPI, PostgreSQL, AWS and LiveKit.",
  },
  {
    company: "DViO Digital",
    title: "Software development engineer (SDE-1)",
    start: "2024-07",
    end: "2026-01",
    startLabel: "Jul 2024",
    endLabel: "Jan 2026",
    points: [
      "Built an award-winning martech analytics dashboard on 20+ APIs, including Google Ads, Meta Ads and Snowflake.",
      "Integrated the Claude API for generated insights, raising engagement by 35%.",
      "Improved Core Web Vitals by 40% with server-side rendering, alongside 25% growth in adoption.",
      "Cut ETL costs by 90% with custom pipelines.",
    ],
    stack: "Next.js, React, Snowflake, REST APIs and the Anthropic Claude API.",
  },
  {
    company: "O2h Technology",
    title: "Full stack developer intern",
    start: "2024-01",
    end: "2024-03",
    startLabel: "Jan 2024",
    endLabel: "Mar 2024",
    points: [
      "Built a resource management platform on the MERN stack.",
      "Improved performance by 30% with Redis caching and lazy loading, and reduced bounce rate by 15%.",
    ],
  },
];

// `core` is what the projects and roles above name; `also` is the rest.
export const toolkit: { group: string; core: string[]; also: string[] }[] = [
  {
    group: "Frontend",
    core: ["React", "Next.js", "TypeScript"],
    also: ["JavaScript (ES6+)", "HTML and CSS", "Redux Toolkit", "Zustand", "TanStack Query", "Tailwind CSS"],
  },
  {
    group: "Backend",
    core: ["Node.js", "Python", "FastAPI", "REST APIs", "Multi-tenant architecture", "JWT and RBAC"],
    also: ["Express", "SQLAlchemy", "WebSockets", "Microservices", "Event-driven design"],
  },
  {
    group: "AI and real-time",
    core: ["LLM integration (OpenAI, Claude, Bedrock)", "RAG with Qdrant", "LiveKit", "Twilio", "MCP"],
    also: ["LangChain", "Prompt engineering", "Tool calling", "WebRTC"],
  },
  {
    group: "Data",
    core: ["PostgreSQL", "MongoDB", "Redis", "Snowflake"],
    also: ["MySQL"],
  },
  {
    group: "Cloud and DevOps",
    core: ["AWS: ECS, Lambda, SQS, RDS, Cognito, CloudWatch"],
    also: ["Docker", "CI/CD with CodePipeline", "Sentry"],
  },
  {
    group: "Testing and process",
    core: ["pytest", "Vitest", "Playwright", "Code review"],
    also: ["Git and GitHub", "Agile and Scrum"],
  },
];

export const education = {
  degree: "B.E. in Computer Science",
  school: "Trinity Academy of Engineering",
  locality: "Pune",
  years: "2020 to 2024",
  grade: "CGPA 9.05 out of 10",
};

export const award = "Winner of the Metron CodeJam problem-solving hackathon";

export const knowsAbout = [
  "Full stack development",
  "React",
  "Next.js",
  "TypeScript",
  "Node.js",
  "Python",
  "FastAPI",
  "PostgreSQL",
  "AWS",
  "Voice AI",
  "LiveKit",
  "Twilio",
  "Retrieval-augmented generation",
  "Large language models",
  "Model Context Protocol",
  "Multi-tenant architecture",
];
