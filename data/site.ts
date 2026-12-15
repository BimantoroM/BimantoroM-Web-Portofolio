// ─────────────────────────────────────────────────────────────
// Everything you see on the site lives in this file.
// Edit the text, add your links, add or remove projects.
// Empty links ("") are simply hidden in the UI.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "I Made Bimantoro Mastra",
  fullName: "I Made Bimantoro Mastra",
  role: "Data Scientist",
  location: "Cibinong, Jawa Barat, Indonesia",
  status: "Open to Data Scientist, Data Analyst and Machine Learning roles",
  email: "bimantoromastra@gmail.com", // TODO: put your real email
  links: {
    github: "https://github.com/BimantoroM", // e.g. https://github.com/yourname
    linkedin: "https://www.linkedin.com/in/i-made-bimantoro-mastra-633759197/", // e.g. https://linkedin.com/in/yourname
    cv: "", // e.g. /cv.pdf (put the file in /public)
  },
};

export type CategoryId =
  | "analytics"
  | "language"
  | "vision"
  | "retrieval"
  | "recommenders";

// Index order matters: it sets the dot colour and the line tint on hover.
export const categories: {
  id: CategoryId;
  label: string;
  color: string;
}[] = [
  { id: "analytics", label: "Analytics", color: "#e0489f" },
  { id: "language", label: "Language", color: "#3fb8a8" },
  { id: "vision", label: "Vision", color: "#b58be0" },
  { id: "retrieval", label: "Retrieval and Agents", color: "#e6b17a" },
  { id: "recommenders", label: "Recommenders", color: "#7f9bd1" },
];

export type Project = {
  slug: string;
  title: string;
  category: CategoryId;
  tagline: string;
  summary: string;
  figure: { value: string; label: string };
  highlights: string[];
  stack: string[];
  featured?: boolean;
  // Embed URL of the presentation shown inside the project popup
  // (e.g. a Google Slides "publish to web" link or a hosted PDF). Empty = placeholder.
  deck?: string;
  links: { github: string; demo: string; slides: string };
};

const none = { github: "", demo: "", slides: "" };

export const projects: Project[] = [
  {
    slug: "telco-churn",
    title: "Telco Customer Churn",
    category: "analytics",
    tagline: "Which customers leave, and why it matters to the business.",
    summary:
      "An exploratory analysis of a telecom customer base, taken from raw columns to business answers, then opened up with model interpretability so every prediction can be explained.",
    figure: { value: "7,043", label: "customers analysed" },
    highlights: [
      "33 column dataset with engineered features and five business questions answered with evidence",
      "Correlation heatmap and written insights, backed by academic references",
      "LIME and SHAP used to explain what drives churn at the customer level",
    ],
    stack: ["Python", "pandas", "Seaborn", "LIME", "SHAP"],
    featured: true,
    links: none,
  },
  {
    slug: "bbca-forecasting",
    title: "BBCA Stock Forecasting",
    category: "analytics",
    tagline: "LSTM against ARIMA on a real Indonesian bank stock.",
    summary:
      "Daily price forecasting for Bank Central Asia, built to test whether a neural network actually beats a classical baseline when the evaluation is done honestly.",
    figure: { value: "30", label: "day input window" },
    highlights: [
      "Chronological 80, 10, 10 split with the scaler fitted on training data only to avoid leakage",
      "Single step and multi step targets compared with RMSE, MAE and MAPE",
      "Three or more hyperparameter configurations tested against an ARIMA baseline",
    ],
    stack: ["Keras", "LSTM", "ARIMA", "MinMax scaling", "Kaggle"],
    links: none,
  },
  {
    slug: "emotion-transformers",
    title: "Emotion Analysis with Transformers",
    category: "language",
    tagline: "Fine tuning DistilBERT to read emotion in short text.",
    summary:
      "A multi class emotion classifier trained on GoEmotions, starting from a pretrained transformer with a fresh classification head and judged by where it fails, not only by its score.",
    figure: { value: "6 to 8", label: "emotion classes" },
    highlights: [
      "Single label samples from GoEmotions, max length 128, 80, 10, 10 split",
      "Accuracy, macro and weighted F1, confusion matrix and learning curves",
      "Baseline against best configuration, followed by error analysis and recommendations",
    ],
    stack: ["Hugging Face", "DistilBERT", "PyTorch", "GoEmotions"],
    links: none,
  },
  {
    slug: "lora-onnx-edge",
    title: "LoRA to ONNX for Edge AI",
    category: "language",
    tagline: "A sentiment model small and fast enough for a device.",
    summary:
      "DistilBERT adapted with LoRA on IMDB reviews, merged, exported to ONNX and quantized to INT8, then measured on what matters at the edge: accuracy, size and latency.",
    figure: { value: "3", label: "runtimes compared" },
    highlights: [
      "Parameter efficient fine tuning with PEFT, three or more LoRA configurations tuned",
      "Merged adapters exported to ONNX opset 14, then dynamic INT8 quantization",
      "PyTorch, ONNX and INT8 compared on accuracy, F1, model size and milliseconds per sample",
    ],
    stack: ["PEFT", "LoRA", "ONNX Runtime", "DistilBERT", "IMDB"],
    featured: true,
    links: none,
  },
  {
    slug: "servitor-arsip",
    title: "Servitor Arsip Prompt Lab",
    category: "language",
    tagline: "A lore assistant that refuses to make things up.",
    summary:
      "A Warhammer 40,000 archive assistant used as a testbed for prompt engineering. The point is not the lore, it is proving a prompt resists hallucination and injection.",
    figure: { value: "41", label: "lore entries" },
    highlights: [
      "Zero shot, few shot and chain of thought compared before choosing one",
      "Prompt v1 with a JSON schema, prompt v2 hardened against hallucination and prompt injection",
      "A/B tested on ten normal questions and ten out of archive questions, with a changelog and decision",
    ],
    stack: ["Groq", "Prompt design", "JSON schema", "Python"],
    links: none,
  },
  {
    slug: "yolov8-road-signs",
    title: "Road Sign Detection",
    category: "vision",
    tagline: "YOLOv8 fine tuned, then raced against its own ONNX export.",
    summary:
      "A custom object detector for road signs, evaluated like a production model and exported to ONNX to check what is gained or lost in speed and accuracy.",
    figure: { value: "2", label: "runtimes benchmarked" },
    highlights: [
      "Fine tuned a pretrained YOLOv8 model on a Roboflow road signs dataset",
      "mAP, precision, recall, confusion matrix and precision recall curve",
      "PyTorch against ONNX on accuracy and inference speed",
    ],
    stack: ["Ultralytics YOLOv8", "ONNX", "Roboflow", "PyTorch"],
    links: none,
  },
  {
    slug: "sofa-product-ads",
    title: "Generative Product Advertising",
    category: "vision",
    tagline: "Restyling a sofa photo with open source image models.",
    summary:
      "Product photo editing with Stable Diffusion inpainting, where only the sofa is edited and the rest of the room has to stay untouched and artifact free.",
    figure: { value: "0", label: "closed source tools" },
    highlights: [
      "White L shaped sofa in a green living room, edited only inside a selected mask",
      "Runs on free Google Colab with open source tools only",
      "Written analysis of strengths, limits, workflow ideas, legal and ethical risks",
    ],
    stack: ["Stable Diffusion", "Inpainting", "Diffusers", "Colab"],
    featured: true,
    links: none,
  },
  {
    slug: "wikipedia-rag",
    title: "Wikipedia RAG Chatbot",
    category: "retrieval",
    tagline: "A chatbot that answers from sources it can show you.",
    summary:
      "A retrieval augmented chatbot over a knowledge base built from Wikipedia, designed so the content can be updated by adding or replacing documents.",
    figure: { value: "Wikipedia", label: "knowledge source" },
    highlights: [
      "LangChain pipeline with Chroma as the vector store",
      "Design choices for the LLM, embeddings and database documented with reasons",
      "Evaluation with a clear list of limitations and recommendations",
    ],
    stack: ["LangChain", "Chroma", "Embeddings", "LLM API"],
    links: none,
  },
  {
    slug: "production-rag",
    title: "Vector DB for Production RAG",
    category: "retrieval",
    tagline: "Taking a RAG prototype and asking if it can survive growth.",
    summary:
      "Question answering over 100 pages of Hugging Face Diffusers documentation, measured with a golden question set and planned for production scale.",
    figure: { value: "100", label: "doc pages indexed" },
    highlights: [
      "Chunks of 800 with 100 overlap, MiniLM embeddings, Chroma with metadata filters",
      "Hybrid search mixing dense and sparse retrieval, scored by hit rate, MRR and latency",
      "HNSW against IVF, plus a production plan for capacity, monitoring and scaling",
      "LLM calls fall back across Groq, Gemini and OpenAI when token usage runs high",
    ],
    stack: ["Chroma", "LangChain", "Hybrid search", "Groq", "Gemini", "OpenAI"],
    featured: true,
    links: none,
  },
  {
    slug: "langgraph-agent",
    title: "Product Information Agent",
    category: "retrieval",
    tagline: "A LangGraph agent that looks things up before it answers.",
    summary:
      "An assistant that answers product questions by calling external tools, with its state, nodes and edges designed and traced end to end.",
    figure: { value: "5+", label: "varied test questions" },
    highlights: [
      "Explicit graph design: state, nodes, edges and a diagram",
      "Tavily web search plus an extra custom tool",
      "Runs traced and evaluated with LangSmith",
    ],
    stack: ["LangGraph", "Tavily", "LangSmith", "Python"],
    links: none,
  },
  {
    slug: "steam-recommender",
    title: "Steam Game Recommender",
    category: "recommenders",
    tagline: "Find your next game from what it is and who plays it.",
    summary:
      "A hybrid recommender that blends what a game is about with what similar players chose, built on a very large Steam interactions file.",
    figure: { value: "41M", label: "interaction rows" },
    highlights: [
      "Content based filtering with TF IDF and cosine similarity",
      "Item based collaborative filtering, comparing like or dislike with ratings",
      "Filtered interactions cached as Parquet so a Colab session never rereads the full file",
    ],
    stack: ["TF IDF", "Cosine similarity", "Parquet", "pandas"],
    links: none,
  },
  {
    slug: "movielens-factorization",
    title: "Matrix Factorization on MovieLens",
    category: "recommenders",
    tagline: "SVD, NMF and ALS, compared fairly.",
    summary:
      "A recommender pipeline that tests explicit and implicit factorization models and then blends them, with attention to data splits and cold start behaviour.",
    figure: { value: "3", label: "factorization models" },
    highlights: [
      "SVD and NMF for ratings, ALS for implicit feedback",
      "RMSE, MAE, precision, recall and NDCG at 10",
      "Train test splits of 80:20, 70:30 and 25:75 compared, hybrid weighting tested across configurations",
    ],
    stack: ["Surprise", "implicit", "ALS", "NDCG"],
    links: none,
  },
];

export type TimelineItem = {
  title: string;
  detail: string;
  // when present, the item opens a detail popup
  popup?: {
    period: string;
    subtitle: string;
    stats: { value: string; label: string }[];
    sections: { label: string; text: string }[];
    tags: string[];
  };
};

export const timeline: TimelineItem[] = [
  {
    title: "BINUS University",
    detail: "Graduated, with a habit of learning new tools quickly and finishing what I start.",
    popup: {
      period: "Sept 2020 – Sept 2024",
      subtitle: "Bachelor's degree in Animation",
      stats: [
        { value: "3.47", label: "final GPA" },
        { value: "4 yrs", label: "Sept 2020 – Sept 2024" },
      ],
      sections: [
        {
          label: "Overview",
          text: "Completed a Bachelor's degree with 3.47 GPA in Animation at BINUS University, focusing on visual communication, animation production, and digital content development.",
        },
        {
          label: "Hands-on experience",
          text: "Throughout the program, I gained hands-on experience in character design, 2D and 3D modeling, storyboarding, animation, and short-film production through individual and collaborative projects.",
        },
        {
          label: "What it gave me",
          text: "Developed a strong foundation in visual storytelling, creative problem-solving, attention to detail, and teamwork. These experiences strengthened my ability to communicate complex ideas through structured and engaging visual narratives.",
        },
      ],
      tags: [
        "Character design",
        "2D and 3D modeling",
        "Storyboarding",
        "Animation",
        "Short-film production",
        "Visual storytelling",
      ],
    },
  },
  {
    title: "Data Science and Machine Learning bootcamp at Dibimbing",
    detail: "Statistics, SQL, machine learning, deep learning and generative AI, learned by building.",
    popup: {
      period: "Jun 2026 – present",
      subtitle: "Data Science and Machine Learning bootcamp",
      stats: [
        { value: "In progress", label: "Jun 2026 – present" },
      ],
      sections: [
        {
          label: "Overview",
          text: "Currently undertaking a Data Science & Machine Learning Bootcamp, focusing on data analysis, statistical exploration, machine learning, and practical AI applications.",
        },
        {
          label: "Hands-on experience",
          text: "Gained hands-on experience through various assignments and portfolio projects, covering business data analysis, predictive modeling, explainable AI, natural language processing, computer vision, and generative AI.",
        },
        {
          label: "How I apply it",
          text: "Applied these concepts to real-world datasets and practical use cases, developing the ability to identify patterns, generate meaningful insights, evaluate machine learning models, and build AI-driven solutions.",
        },
      ],
      tags: [
        "Data analysis",
        "Predictive modeling",
        "Explainable AI",
        "NLP",
        "Computer vision",
        "Generative AI",
      ],
    },
  },
  {
    title: "Now",
    detail: "Looking for a first role in data science, data analysis or machine learning.",
  },
];

export const approach = [
  {
    title: "Start from the business question",
    text: "Before building a model, I define the decision it should support and the cost of a wrong prediction.",
  },
  {
    title: "Make results explainable",
    text: "I use SHAP, LIME and clear written reports so stakeholders can understand, trust and challenge the output.",
  },
  {
    title: "Validate under realistic conditions",
    text: "Notebook accuracy is only a starting point. I assess model size, latency and failure cases on the intended deployment setup.",
  },
];

export type Certification = {
  title: string;
  issuer: string;
  issued: string;
  credentialId: string;
  skill: string;
  // Link to the credential page. Leave empty to show the card without a link.
  url: string;
};

// Newest first. Replace each url with the exact link behind "Show credential"
// on your profile if it differs.
export const certifications: Certification[] = [
  {
    title: "Python (Basic)",
    issuer: "HackerRank",
    issued: "Oct 2026",
    credentialId: "0c2a349118ce",
    skill: "Python",
    url: "https://www.hackerrank.com/certificates/0c2a349118ce",
  },
  {
    title: "SQL (Advanced)",
    issuer: "HackerRank",
    issued: "Oct 2026",
    credentialId: "42c7d997fb02",
    skill: "SQL",
    url: "https://www.hackerrank.com/certificates/42c7d997fb02",
  },
  {
    title: "SQL (Intermediate)",
    issuer: "HackerRank",
    issued: "Sep 2026",
    credentialId: "f525d13d0932",
    skill: "SQL",
    url: "https://www.hackerrank.com/certificates/f525d13d0932",
  },
  {
    title: "SQL (Basic)",
    issuer: "HackerRank",
    issued: "Sep 2026",
    credentialId: "561006002B21",
    skill: "SQL",
    url: "https://www.hackerrank.com/certificates/561006002B21",
  },
];

export const skills: { group: string; items: string[] }[] = [
  {
    group: "Data and statistics",
    items: ["Python", "pandas", "SQL", "PostgreSQL", "EDA", "Hypothesis testing", "Regression", "Ridge and Lasso"],
  },
  {
    group: "Machine learning",
    items: ["Feature engineering", "Model evaluation", "LIME", "SHAP", "Time series", "Recommender systems"],
  },
  {
    group: "Deep learning",
    items: ["Keras", "PyTorch", "Transformers", "PEFT and LoRA", "YOLOv8", "ONNX", "Quantization"],
  },
  {
    group: "Generative AI",
    items: ["LangChain", "LangGraph", "RAG", "Chroma", "Prompt engineering", "Stable Diffusion", "LangSmith"],
  },
  {
    group: "Tools",
    items: ["Google Colab", "Git and GitHub", "Roboflow", "Jupyter", "VS Code"],
  },
];
