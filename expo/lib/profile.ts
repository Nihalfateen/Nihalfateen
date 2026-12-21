// Nihal Fateen's portfolio content, taken from his CV. Screens read from here; nothing in this file draws.

export type Project = {
  id: string;
  name: string;
  kind: string;
  stack: string[];
  methods: string[];
  points: string[];
};

export const person = {
  name: "Nihal Fateen",
  role: "Software Engineer",
  focus: "Applied AI, NLP & Machine Learning",
  location: "Lisbon, Portugal",
  email: "nihalahmedfateen@gmail.com",
  phone: "+351 917 793 780",
  linkedin: "https://www.linkedin.com/in/nihal-fateen-9a871a190/",
  github: "https://github.com/NihalFateen",
  summary:
    "Software engineer with five years of software development experience across Salesforce and mobile applications. Builds Python projects in information retrieval, retrieval-augmented generation (RAG), and machine learning. Current MSc research compares approaches to multivariate time-series anomaly detection.",
  openTo: "Open to collaborating on AI-driven, backend, or automation projects.",
};

export const projects: Project[] = [
  {
    id: "searchio",
    name: "Searchio",
    kind: "Information Retrieval & RAG",
    stack: ["Python", "FastAPI", "Flutter Web", "NLTK"],
    methods: ["SPIMI inverted indexing", "BM25", "RAG"],
    points: [
      "Parsed Portuguese Wikipedia articles and applied tokenization, stemming and stopword filtering. Built a SPIMI inverted index and used BM25 to rank results.",
      "Used a forward index to support relevance feedback from selected articles. Exposed ranked results and document views through a FastAPI backend and Flutter Web interface.",
      "Added a RAG workflow that supplies retrieved Wikipedia passages to a language model as context for answer generation.",
    ],
  },
  {
    id: "pdf-chatbot",
    name: "PDF Question-Answering Chatbot",
    kind: "Document-grounded answers",
    stack: ["Python", "Groq API", "PyPDF2", "scikit-learn"],
    methods: ["TF-IDF", "Cosine similarity", "Query expansion"],
    points: [
      "Extracted and cleaned PDF text, split it into overlapping passages, and ranked passages using query expansion, TF-IDF and cosine similarity.",
      "Passed the highest-ranked passages to a language model through the Groq API to generate document-grounded answers.",
    ],
  },
  {
    id: "anomaly",
    name: "Multivariate Time-Series Anomaly Detection",
    kind: "MSc Dissertation",
    stack: ["Python", "TSB-AD"],
    methods: ["OmniAnomaly", "Principal component analysis (PCA)"],
    points: [
      "Compares OmniAnomaly, a stochastic recurrent neural network, against a PCA baseline using a consistent benchmark and evaluation protocol. Analyzes variation across machines using mean and standard deviation.",
    ],
  },
  {
    id: "phishing",
    name: "Phishing URL Detection",
    kind: "Machine learning classifier",
    stack: ["Python", "scikit-learn", "Streamlit"],
    methods: ["Logistic regression", "Random forest"],
    points: [
      "Compared classifiers on 234,894 URLs using a domain-disjoint split to evaluate unseen domains. Random forest achieved 99.44% F1 on the held-out split.",
      "Built a Streamlit demonstration and validated the classification and evaluation pipeline with automated tests.",
    ],
  },
  {
    id: "flappy",
    name: "Flappy Bird",
    kind: "Neuroevolution Agent",
    stack: ["Python", "NumPy", "WebSockets"],
    methods: ["Multilayer perceptron (MLP)", "Neuroevolution"],
    points: [
      "Built an agent with an MLP policy and used game scores as the fitness signal to evolve its weights.",
    ],
  },
  {
    id: "connect-four",
    name: "Connect Four",
    kind: "Game-Playing Agent",
    stack: ["Python", "WebSockets"],
    methods: ["Minimax", "Alpha-beta pruning", "Heuristic evaluation"],
    points: [
      "Implemented depth-5 minimax with alpha-beta pruning and a heuristic that rewards center control and scores four-cell patterns. The agent reads board updates and sends its selected move over WebSockets.",
    ],
  },
];

export const skills = [
  {
    group: "AI, ML & retrieval",
    items: [
      "RAG", "Groq LLM API", "scikit-learn", "NumPy", "Document parsing", "Tokenization", "Stemming",
      "Lemmatization", "Inverted indexing", "BM25", "TF-IDF", "Cosine similarity",
    ],
  },
  { group: "Framework familiarity", items: ["LangChain", "Hugging Face smolagents"] },
  {
    group: "Software engineering",
    items: [
      "Python", "FastAPI", "Flask", "PostgreSQL", "Firebase", "Docker", "Flutter", "Dart", "REST APIs", "GraphQL",
      "SOAP APIs", "Git", "Automated testing",
    ],
  },
];

export const experience = [
  {
    role: "Salesforce Developer",
    company: "LinkTSP",
    place: "Cairo, Egypt",
    period: "April 2023 to August 2025",
    points: [
      "Developed and tested application components, workflow automation and REST/SOAP integrations; handled JSON payloads, authentication and access controls.",
      "Worked with analysts and QA to debug production issues and support tested releases with Git and Salesforce CLI.",
    ],
  },
  {
    role: "Flutter Developer",
    company: "Advance International Co. (AICTEC)",
    place: "Cairo, Egypt",
    period: "",
    points: [
      "Built Flutter features for Musahm, a corporate governance app, and integrated real-time data through REST and GraphQL. Built product search and order-management features for Agriunion.",
    ],
  },
];

export const education = [
  { degree: "MSc, Robotics and Intelligent Systems", school: "University of Aveiro", period: "2025 to present", note: "" },
  {
    degree: "BSc (Hons), Computer Systems Engineering",
    school: "University of Greenwich",
    period: "2018 to 2022",
    note: "Upper Second-Class Honours (2:1)",
  },
];

export const certificates = [
  "Huawei: Artificial Intelligence course certificate",
  "Huawei: Cloud Computing course certificate",
  "Junior Researcher Competition: Certificate of Participation",
  "Orange Digital Center Flutter Hackathon: Certificate of Participation (Lavie)",
];

export const languages = [
  { name: "Arabic", level: "Native" },
  { name: "English", level: "Fluent (C1)" },
  { name: "Portuguese", level: "Basic (A1)" },
];
