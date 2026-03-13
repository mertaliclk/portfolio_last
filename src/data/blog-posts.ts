export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO date string
  readTime: string;
  tags: string[];
  content: BlogSection[];
}

export interface BlogSection {
  type: 'paragraph' | 'heading' | 'code' | 'list' | 'image' | 'quote' | 'callout';
  content: string;
  language?: string; // for code blocks
  items?: string[]; // for lists
  alt?: string; // for images
  calloutType?: 'info' | 'warning' | 'tip'; // for callouts
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'building-honeypot-security-system',
    title: 'Building a Honeypot Security System: Lessons from Deceptive Defense',
    description:
      'How I designed and deployed a honeypot system to study real-world attack patterns, and what the data revealed about modern threat actors.',
    date: '2025-01-15',
    readTime: '8 min read',
    tags: ['Cybersecurity', 'Python', 'Networking'],
    content: [
      {
        type: 'paragraph',
        content:
          'Security isn\'t just about building walls. It\'s about understanding your adversary. That philosophy led me to build a honeypot system that mimics vulnerable services to attract and study real attack patterns.',
      },
      {
        type: 'heading',
        content: 'Why Honeypots Matter',
      },
      {
        type: 'paragraph',
        content:
          'Traditional security is reactive: you patch vulnerabilities after they\'re discovered, block IPs after they attack. Honeypots flip this dynamic. By deploying intentionally vulnerable-looking services, you can proactively study what attackers target, how they operate, and what tools they use, all without risk to your real infrastructure.',
      },
      {
        type: 'heading',
        content: 'The Architecture',
      },
      {
        type: 'paragraph',
        content:
          'I built the system using Python with asyncio for handling concurrent connections. The honeypot emulates SSH, HTTP, and FTP services, each carefully crafted to appear authentic while logging every interaction.',
      },
      {
        type: 'code',
        language: 'python',
        content: `class SSHHoneypot(asyncio.Protocol):
    def connection_made(self, transport):
        self.transport = transport
        self.peer = transport.get_extra_info('peername')
        logger.info(f"Connection from {self.peer}")
        # Send banner mimicking OpenSSH
        transport.write(b"SSH-2.0-OpenSSH_7.4\\r\\n")
    
    def data_received(self, data):
        # Log credential attempts
        self.log_attempt(data)
        # Simulate authentication flow
        self.simulate_auth_response(data)`,
      },
      {
        type: 'heading',
        content: 'Key Findings',
      },
      {
        type: 'list',
        content: 'After 30 days of deployment, the data revealed several patterns:',
        items: [
          'SSH brute-force attacks accounted for 73% of all activity',
          'The most common username/password combo was still root/admin',
          'Automated scanners typically probe within 8 minutes of deployment',
          'A significant portion of traffic originated from compromised IoT devices',
        ],
      },
      {
        type: 'heading',
        content: 'Takeaways',
      },
      {
        type: 'paragraph',
        content:
          'The biggest lesson: the internet is a hostile environment by default. Services get probed within minutes of going live. This project reinforced my belief that security must be designed in from the start, not bolted on later. Every exposed port is a potential attack surface, and understanding how attackers think is the first step to building resilient systems.',
      },
    ],
  },
  {
    slug: 'ml-gender-classification-from-scratch',
    title: 'Training a Gender Classification Model: A Deep Dive into CNNs',
    description:
      'Walking through the process of building, training, and optimizing a CNN for gender classification, including the pitfalls and hard-won optimizations.',
    date: '2025-01-02',
    readTime: '10 min read',
    tags: ['Machine Learning', 'Python', 'Computer Vision'],
    content: [
      {
        type: 'paragraph',
        content:
          'Computer vision is one of those fields where the gap between "it works on paper" and "it works in production" is enormous. This post walks through my experience building a gender classification model, the mistakes, the breakthroughs, and the unexpected challenges.',
      },
      {
        type: 'heading',
        content: 'The Dataset Challenge',
      },
      {
        type: 'paragraph',
        content:
          'I started with the UTKFace dataset, which provides 20,000+ face images labeled with age, gender, and ethnicity. But raw data is never clean. I found mislabeled samples, extreme lighting variations, and inconsistent face crops that required careful preprocessing.',
      },
      {
        type: 'heading',
        content: 'Model Architecture',
      },
      {
        type: 'paragraph',
        content:
          'Rather than jumping straight to a pre-trained model, I built a custom CNN to deeply understand the fundamentals. The architecture uses progressive feature extraction with batch normalization and dropout for regularization.',
      },
      {
        type: 'code',
        language: 'python',
        content: `model = Sequential([
    Conv2D(32, (3, 3), activation='relu', input_shape=(128, 128, 3)),
    BatchNormalization(),
    MaxPooling2D((2, 2)),
    
    Conv2D(64, (3, 3), activation='relu'),
    BatchNormalization(),
    MaxPooling2D((2, 2)),
    
    Conv2D(128, (3, 3), activation='relu'),
    BatchNormalization(),
    MaxPooling2D((2, 2)),
    
    Flatten(),
    Dense(256, activation='relu'),
    Dropout(0.5),
    Dense(1, activation='sigmoid')
])`,
      },
      {
        type: 'heading',
        content: 'The Overfitting Trap',
      },
      {
        type: 'paragraph',
        content:
          'My first model hit 99% training accuracy but only 78% validation accuracy, a classic case of overfitting. The solution came from a combination of aggressive data augmentation (random flips, rotations, brightness shifts), increased dropout, and early stopping. After these changes, validation accuracy climbed to 94.2%.',
      },
      {
        type: 'heading',
        content: 'Lessons Learned',
      },
      {
        type: 'list',
        content: '',
        items: [
          'Data quality matters more than model complexity. Cleaning the dataset gave a bigger accuracy boost than adding layers',
          'Start simple and iterate. My best results came from a refined simple architecture, not a complex one',
          'Always visualize what the model is learning. GradCAM showed my early model was focusing on hair length rather than facial features',
          'Batch normalization was the single most impactful addition for training stability',
        ],
      },
    ],
  },
  {
    slug: 'real-time-video-conferencing-webrtc',
    title: 'Building Real-Time Video Conferencing with WebRTC',
    description:
      'A technical exploration of peer-to-peer video communication, STUN/TURN servers, and the challenges of real-time media on the web.',
    date: '2024-12-18',
    readTime: '7 min read',
    tags: ['WebRTC', 'JavaScript', 'Networking'],
    content: [
      {
        type: 'paragraph',
        content:
          'Video conferencing feels like magic until you try to build it yourself. Then it becomes a crash course in networking, codec negotiation, NAT traversal, and the unforgiving nature of real-time communication.',
      },
      {
        type: 'heading',
        content: 'The WebRTC Stack',
      },
      {
        type: 'paragraph',
        content:
          'WebRTC provides three core APIs: getUserMedia for camera/mic access, RTCPeerConnection for the peer-to-peer connection, and RTCDataChannel for arbitrary data. The signaling layer, how peers discover and connect to each other, is left as an exercise for the developer.',
      },
      {
        type: 'heading',
        content: 'NAT Traversal: The Real Challenge',
      },
      {
        type: 'paragraph',
        content:
          'Most users sit behind NATs and firewalls, which means direct peer-to-peer connections aren\'t straightforward. The ICE (Interactive Connectivity Establishment) framework uses STUN servers to discover public IPs and TURN servers as relays when direct connections fail. In my testing, about 15% of connections required TURN relay, a non-trivial percentage that you can\'t ignore.',
      },
      {
        type: 'code',
        language: 'javascript',
        content: `const configuration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    {
      urls: 'turn:your-turn-server.com:3478',
      username: 'user',
      credential: 'pass'
    }
  ]
};

const peerConnection = new RTCPeerConnection(configuration);

// Add local stream tracks
localStream.getTracks().forEach(track => {
  peerConnection.addTrack(track, localStream);
});`,
      },
      {
        type: 'heading',
        content: 'Handling Network Variability',
      },
      {
        type: 'paragraph',
        content:
          'The hardest part wasn\'t getting video to flow. It was keeping it flowing smoothly. Network conditions change constantly, and the system needs to adapt. I implemented bandwidth estimation, dynamic resolution scaling, and graceful degradation that drops to audio-only when bandwidth is critically low.',
      },
      {
        type: 'heading',
        content: 'What I\'d Do Differently',
      },
      {
        type: 'list',
        content: '',
        items: [
          'Use a Selective Forwarding Unit (SFU) instead of full mesh for 3+ participants. Mesh doesn\'t scale',
          'Implement simulcast from the start. Sending multiple quality layers lets the server adapt per-viewer',
          'Invest more in the UI/UX of connection status. Users need to understand when quality drops and why',
        ],
      },
    ],
  },
  {
    slug: 'rag-pipelines-practical-guide',
    title: 'Building RAG Pipelines That Actually Work in Production',
    description:
      'A practical walkthrough of Retrieval-Augmented Generation, from naive vector search to production-grade pipelines with re-ranking, chunking strategies, and evaluation.',
    date: '2025-02-10',
    readTime: '12 min read',
    tags: ['AI', 'LLMs', 'LangChain', 'Python'],
    content: [
      {
        type: 'paragraph',
        content:
          'Everyone is building RAG pipelines. Very few are building ones that work reliably. After shipping RAG-powered features across two companies, here\'s what I\'ve learned about bridging the gap between a demo and a system you can trust.',
      },
      {
        type: 'heading',
        content: 'Why RAG Over Fine-Tuning?',
      },
      {
        type: 'paragraph',
        content:
          'Fine-tuning bakes knowledge into model weights. It\'s expensive, slow to update, and prone to hallucination about specifics. RAG keeps your knowledge external in a retrievable store: cheaper to update, auditable, and you can point to exactly which documents informed an answer. For most enterprise use cases, RAG wins.',
      },
      {
        type: 'heading',
        content: 'The Chunking Problem',
      },
      {
        type: 'paragraph',
        content:
          'Your retrieval is only as good as your chunks. I\'ve tried fixed-size (512 tokens), sentence-level, and recursive character splitting. The winner? Semantic chunking, splitting on topic boundaries using embedding similarity. It preserves context and dramatically improves retrieval precision.',
      },
      {
        type: 'code',
        language: 'python',
        content: `from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings
from langchain_community.vectorstores import FAISS

# Semantic-aware chunking
splitter = RecursiveCharacterTextSplitter(
    chunk_size=800,
    chunk_overlap=200,
    separators=["\\n\\n", "\\n", ". ", " "]
)
chunks = splitter.split_documents(documents)

# Embed and index
embeddings = OpenAIEmbeddings(model="text-embedding-3-small")
vectorstore = FAISS.from_documents(chunks, embeddings)

# Retrieve with re-ranking
retriever = vectorstore.as_retriever(
    search_type="mmr",  # Maximal Marginal Relevance
    search_kwargs={"k": 8, "fetch_k": 20}
)`,
      },
      {
        type: 'heading',
        content: 'Re-Ranking Changes Everything',
      },
      {
        type: 'paragraph',
        content:
          'Vector similarity is a blunt instrument. Adding a cross-encoder re-ranker (like Cohere Rerank or a local cross-encoder model) on top of initial retrieval improved answer quality by roughly 30% in my evaluations. The pattern: retrieve broadly (top-20), re-rank precisely (top-5), then feed to the LLM.',
      },
      {
        type: 'heading',
        content: 'Evaluation: The Part Everyone Skips',
      },
      {
        type: 'list',
        content: 'You can\'t improve what you don\'t measure. My evaluation stack:',
        items: [
          'Retrieval precision: are the right documents being pulled? Measured with labeled query-document pairs',
          'Answer faithfulness: does the response stay grounded in retrieved context? I use LLM-as-judge with citation checking',
          'Latency budgets: P95 retrieval under 200ms, full pipeline under 3 seconds',
          'Regression testing: a golden set of 50 queries where I know the expected answers, run on every pipeline change',
        ],
      },
      {
        type: 'heading',
        content: 'Key Takeaway',
      },
      {
        type: 'paragraph',
        content:
          'RAG is not a solved problem. It\'s an engineering discipline. The difference between a demo and production is chunking strategy, re-ranking, evaluation, and relentless iteration on edge cases. Start simple, measure everything, and optimize the retrieval layer before touching the generation prompt.',
      },
    ],
  },
  {
    slug: 'llm-agents-autonomous-systems',
    title: 'LLM Agents: Building Autonomous AI Systems That Reason and Act',
    description:
      'How to build AI agents that plan, use tools, and self-correct, from ReAct prompting to multi-agent architectures.',
    date: '2025-03-01',
    readTime: '11 min read',
    tags: ['AI', 'Agents', 'LangChain', 'Python'],
    content: [
      {
        type: 'paragraph',
        content:
          'The most exciting shift in AI right now isn\'t bigger models. It\'s agents. Systems that don\'t just generate text but reason about problems, break them into steps, call external tools, and self-correct when things go wrong. I\'ve been building these for the past year, and here\'s what actually works.',
      },
      {
        type: 'heading',
        content: 'What Makes an Agent?',
      },
      {
        type: 'paragraph',
        content:
          'An LLM agent is a loop: observe the current state, reason about what to do next, take an action (call a tool, write code, search the web), observe the result, and repeat until the task is done. The ReAct (Reasoning + Acting) pattern is the foundation. The model explicitly writes its reasoning before choosing an action.',
      },
      {
        type: 'heading',
        content: 'Tool Design Matters More Than You Think',
      },
      {
        type: 'paragraph',
        content:
          'The tools you give an agent define its capabilities. I learned the hard way that tool descriptions are essentially prompts. If you describe a tool poorly, the agent will misuse it. Keep tool interfaces narrow, return structured data, and always include error cases in descriptions.',
      },
      {
        type: 'code',
        language: 'python',
        content: `from langchain.tools import tool
from langchain.agents import AgentExecutor, create_react_agent

@tool
def search_database(query: str) -> str:
    """Search the product database for items matching the query.
    Returns a JSON list of matching products with name, price, stock.
    Returns an empty list if no matches found.
    Use specific product names or categories for best results."""
    results = db.search(query, limit=5)
    return json.dumps(results)

@tool
def calculate_shipping(weight_kg: float, destination: str) -> str:
    """Calculate shipping cost for a package.
    weight_kg: Package weight in kilograms (must be > 0).
    destination: Country code (e.g., 'US', 'TR', 'DE').
    Returns JSON with cost, estimated_days, and carrier."""
    return json.dumps(shipping_api.quote(weight_kg, destination))

# Build the agent
agent = create_react_agent(llm, [search_database, calculate_shipping], prompt)
executor = AgentExecutor(agent=agent, tools=tools, max_iterations=10)`,
      },
      {
        type: 'heading',
        content: 'Failure Modes and Guardrails',
      },
      {
        type: 'list',
        content: 'Agents fail in creative ways. The guardrails I always include:',
        items: [
          'Max iteration limits: agents can loop forever without them',
          'Output validation: parse and type-check every tool response before feeding it back',
          'Cost tracking: each iteration costs tokens; set budget caps per request',
          'Human-in-the-loop escape hatches: flag low-confidence decisions for review',
          'Structured logging: every thought, action, and observation gets logged for debugging',
        ],
      },
      {
        type: 'heading',
        content: 'Multi-Agent Architectures',
      },
      {
        type: 'paragraph',
        content:
          'For complex tasks, a single agent isn\'t enough. I\'ve had success with a supervisor pattern: a planning agent breaks the task into subtasks, delegates to specialist agents (researcher, coder, reviewer), and synthesizes their outputs. The key insight is that agents communicate better when they pass structured data, not free-form text.',
      },
      {
        type: 'heading',
        content: 'Where This Is Heading',
      },
      {
        type: 'paragraph',
        content:
          'We\'re moving from prompt engineering to system engineering. The developers who thrive in the agent era will be the ones who think in terms of architectures, evaluation frameworks, and failure modes, not just clever prompts. Build observability in from day one.',
      },
    ],
  },
  {
    slug: 'prompt-engineering-beyond-basics',
    title: 'Prompt Engineering Beyond the Basics: Patterns That Scale',
    description:
      'Advanced prompt engineering techniques I use in production, from chain-of-thought to structured output, few-shot calibration, and self-consistency.',
    date: '2025-02-20',
    readTime: '9 min read',
    tags: ['AI', 'LLMs', 'Prompt Engineering'],
    content: [
      {
        type: 'paragraph',
        content:
          'Most prompt engineering advice stops at "be specific" and "give examples." That gets you 60% of the way. This post covers the patterns that handle the other 40%, the techniques I rely on for production AI systems where reliability matters.',
      },
      {
        type: 'heading',
        content: 'Chain-of-Thought Is Not Optional',
      },
      {
        type: 'paragraph',
        content:
          'For any task requiring reasoning, such as classification with edge cases, multi-step calculations, or code generation, explicitly instructing the model to think step-by-step before answering improves accuracy dramatically. But the real trick is structured chain-of-thought: tell the model exactly what steps to reason through.',
      },
      {
        type: 'code',
        language: 'text',
        content: `You are a code review assistant. For each code snippet:

1. IDENTIFY the programming language and framework
2. LIST any bugs or logic errors (be specific about line references)
3. ASSESS security vulnerabilities (injection, auth, data exposure)
4. SUGGEST performance improvements with estimated impact
5. RATE overall quality: Critical / Needs Work / Acceptable / Good

Think through each step before providing your final assessment.
Format your response as JSON matching this schema:
{
  "language": string,
  "bugs": [{"line": number, "issue": string, "severity": string}],
  "security": [{"type": string, "description": string}],
  "performance": [{"suggestion": string, "impact": "low"|"medium"|"high"}],
  "rating": string
}`,
      },
      {
        type: 'heading',
        content: 'Few-Shot Calibration',
      },
      {
        type: 'paragraph',
        content:
          'Examples in prompts aren\'t just for showing format. They calibrate the model\'s behavior. Choose examples that cover edge cases and boundary conditions, not just happy paths. Three well-chosen examples beat ten generic ones. I always include at least one example where the correct answer is "I don\'t know" or "not applicable" to prevent the model from always producing an answer.',
      },
      {
        type: 'heading',
        content: 'Self-Consistency: Ask Three Times',
      },
      {
        type: 'paragraph',
        content:
          'For high-stakes outputs, I run the same prompt 3-5 times with temperature > 0 and take the majority answer. This is called self-consistency, and it catches the ~15% of cases where a single generation might hallucinate or reason incorrectly. The cost is linear, but the reliability gain is worth it for classification and extraction tasks.',
      },
      {
        type: 'heading',
        content: 'Structured Outputs Are a Superpower',
      },
      {
        type: 'list',
        content: 'Always force structured output when possible:',
        items: [
          'JSON mode or function calling eliminates parsing headaches',
          'Define explicit schemas. The model follows constraints better when they\'re formal',
          'Include enums for categorical fields to prevent creative interpretations',
          'Add a "confidence" field. Models are surprisingly well-calibrated when you ask them to self-assess',
        ],
      },
      {
        type: 'heading',
        content: 'The Meta-Lesson',
      },
      {
        type: 'paragraph',
        content:
          'Prompt engineering is software engineering. Version your prompts, test them against eval sets, measure regressions, and treat them as code that gets reviewed. The teams shipping reliable AI products are the ones treating prompts with the same rigor as any other critical system component.',
      },
    ],
  },
];
