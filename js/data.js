// =========================================================================
    // GROUNDED DATA (Strictly verified from TheMaryamIsmail GitHub profile)
    // =========================================================================
    const SLIDES_META = [
      { num: '01', title: 'Intro', desc: 'Hero, live GitHub stats & Neural Core 3D stage.' },
      { num: '02', title: 'Journey', desc: 'Philosophy, Saylani AI & SZABIST Web training, Instructor role.' },
      { num: '03', title: 'RAG Pipeline', desc: 'Interactive 6-stage Retrieval-Augmented Generation explorer.' },
      { num: '04', title: 'Projects', desc: '7 verified GitHub AI agents, RAG apps & Python chatbots.' },
      { num: '05', title: 'Tech Stack', desc: 'AI/ML, Frontend & Backend capabilities with 3D focus.' },
      { num: '06', title: 'Connect', desc: 'GitHub, LinkedIn & quick project brief builder.' }
    ];

    const PROJECTS = [
      {
        id: 'research-assistant-rag',
        name: 'Research-Assistant-RAG',
        displayName: 'Research Assistant (RAG)',
        lang: 'HTML',
        stars: 1,
        category: 'rag',
        desc: 'Retrieval-Augmented Generation (RAG) research assistant designed to surface grounded insights from custom knowledge sources.',
        tags: ['RAG', 'LLM', 'HTML'],
        url: 'https://github.com/TheMaryamIsmail/Research-Assistant-RAG'
      },
      {
        id: 'ai-assistant-basic-to-rag',
        name: 'ai_assistant_basic_to_rag',
        displayName: 'AI Assistant: Basic to RAG',
        lang: 'Python',
        stars: 0,
        category: 'rag',
        desc: 'Step-by-step guide and practical implementation tracking the evolution from a basic prompt-driven assistant to a context-aware RAG pipeline using document loaders, vector embeddings, ChromaDB/FAISS, and grounded responses.',
        tags: ['LangChain', 'ChromaDB', 'FAISS', 'Embeddings'],
        url: 'https://github.com/TheMaryamIsmail/ai_assistant_basic_to_rag'
      },
      {
        id: 'ai-job-desc-analyzer',
        name: 'AI-Job-Description-Analyzer',
        displayName: 'AI Job Description Analyzer',
        lang: 'HTML',
        stars: 0,
        category: 'agents',
        desc: 'AI-powered web tool focused on analyzing and breaking down job descriptions into clear, actionable insights.',
        tags: ['AI Tool', 'NLP', 'HTML'],
        url: 'https://github.com/TheMaryamIsmail/AI-Job-Description-Analyzer'
      },
      {
        id: 'refund-assistant',
        name: 'Refund-Assistant',
        displayName: 'Refund Assistant',
        lang: 'Python',
        stars: 0,
        category: 'python',
        desc: 'Python-based automated refund assistance workflow built to streamline customer support and policy handling.',
        tags: ['Python', 'Automation', 'Assistant'],
        url: 'https://github.com/TheMaryamIsmail/Refund-Assistant'
      },
      {
        id: 'software-dev-agent',
        name: 'software-development-agent',
        displayName: 'Software Development Agent',
        lang: 'HTML',
        stars: 0,
        category: 'agents',
        desc: 'Interactive software development agent interface exploring AI-assisted coding and task workflows.',
        tags: ['AI Agent', 'DevTools', 'HTML'],
        url: 'https://github.com/TheMaryamIsmail/software-development-agent'
      },
      {
        id: 'traffic-assistant',
        name: 'Traffic-Assistant',
        displayName: 'Traffic Assistant',
        lang: 'HTML',
        stars: 0,
        category: 'agents',
        desc: 'Interactive traffic assistance web application turning routing/assistant logic into a visual user experience.',
        tags: ['Assistant', 'Web UI', 'HTML'],
        url: 'https://github.com/TheMaryamIsmail/Traffic-Assistant'
      },
      {
        id: 'whatsapp-derm-chatbot',
        name: 'WhatsApp-Appointment-FAQ-Chatbot-for-a-Dermatology-Clinic',
        displayName: 'Dermatology WhatsApp Chatbot',
        lang: 'Python',
        stars: 0,
        category: 'python',
        desc: 'WhatsApp appointment scheduling and FAQ chatbot built in Python tailored for a dermatology clinic.',
        tags: ['Python', 'WhatsApp Bot', 'Healthcare FAQ'],
        url: 'https://github.com/TheMaryamIsmail/WhatsApp-Appointment-FAQ-Chatbot-for-a-Dermatology-Clinic'
      }
    ];

    const RAG_STAGES = [
      {
        num: '01',
        short: 'Docs',
        tag: 'Ingestion Layer',
        title: 'Custom Documents',
        desc: 'Load external knowledge bases such as PDFs, plain text (.txt), and Markdown files so the assistant can reason beyond base model training data.',
        tools: ['PDF Loaders', '.txt Files', 'Markdown', 'LangChain'],
        code: `# Step 1: Load custom knowledge\nloader = DirectoryLoader("./docs")\ndocuments = loader.load()\n# Ready for chunking pipeline`
      },
      {
        num: '02',
        short: 'Chunks',
        tag: 'Processing Layer',
        title: 'Text Splitting & Chunks',
        desc: 'Split long documents into clean, overlapping text chunks that preserve semantic meaning while fitting cleanly inside embedding and prompt token limits.',
        tools: ['Text Splitters', 'Overlap Window', 'Token Control'],
        code: `# Step 2: Split into semantic chunks\nsplitter = RecursiveCharacterTextSplitter(\n  chunk_size=800, chunk_overlap=120\n)\nchunks = splitter.split_documents(documents)`
      },
      {
        num: '03',
        short: 'Embed',
        tag: 'Representation Layer',
        title: 'Vector Embeddings',
        desc: 'Convert each text chunk into dense numerical vectors that capture semantic meaning, enabling similarity lookup instead of brittle keyword matching.',
        tools: ['Sentence-Transformers', 'OpenAI Embeddings', 'Vectors'],
        code: `# Step 3: Encode chunks to vectors\nembeddings = HuggingFaceEmbeddings(\n  model_name="all-MiniLM-L6-v2"\n)\n# Maps text -> semantic vector space`
      },
      {
        num: '04',
        short: 'VectorDB',
        tag: 'Storage Layer',
        title: 'Vector Database',
        desc: 'Store and index document embeddings in fast local or persistent vector stores for low-latency semantic retrieval at query time.',
        tools: ['ChromaDB', 'FAISS', 'Semantic Index'],
        code: `# Step 4: Index in Vector Store\nvector_db = Chroma.from_documents(\n  documents=chunks,\n  embedding=embeddings\n)\n# Indexed for rapid lookup`
      },
      {
        num: '05',
        short: 'Retrieve',
        tag: 'Search Layer',
        title: 'Similarity Search',
        desc: 'Embed the user question into the same vector space and run similarity search to fetch the most relevant context snippets from the database.',
        tools: ['Query Vector', 'Top-K Retrieval', 'Context Ranking'],
        code: `# Step 5: Match user query\ncontext = vector_db.similarity_search(\n  query=user_question, k=4\n)\n# Returns top grounded snippets`
      },
      {
        num: '06',
        short: 'Output',
        tag: 'Generation Layer',
        title: 'Grounded LLM Response',
        desc: 'Inject retrieved context together with the user prompt into the LLM so the final answer is accurate, traceable, and grounded in source documents.',
        tools: ['OpenAI', 'Hugging Face', 'Ollama', 'Prompting'],
        code: `# Step 6: Generate grounded reply\nprompt = f"Context: {context}\\nQ: {user_question}"\nresponse = llm.invoke(prompt)\n# Context-aware final response`
      }
    ];
