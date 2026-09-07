/**
 * Semester 7 C.B.C.S. Syllabus Data — RTMNU B.Tech CSE
 *
 * Source: "7th Sem Syllabus CSE_compressed.pdf"
 * University: Rashtrasant Tukadoji Maharaj Nagpur University, Nagpur
 * Programme: Four Year Bachelor of Technology (B.Tech.)
 * Branch: Computer Science and Engineering
 * Semester: Seventh (C.B.C.S.)
 *
 * IMPORTANT: Course codes are stored EXACTLY as they appear in the PDF.
 * Some elective codes appear repeated or inconsistent across pages.
 * These are preserved as-is — not guessed or normalized.
 */

export interface CourseOutcome {
  code: string
  description: string
}

export interface SyllabusUnit {
  number: number
  title: string
  hours: number
  topics: string[]
}

export interface Textbook {
  author: string
  title: string
  edition?: string
  publisher?: string
  year?: number
}

export interface Semester7Subject {
  id: string
  name: string
  courseCode: string
  courseCodeSource: string
  category: string
  load: string
  credits: number
  marks: {
    total: number
    internal: number
    university: number
  }
  aims: string[]
  prerequisites: string
  objectives: string[]
  courseOutcomes: CourseOutcome[]
  units: SyllabusUnit[]
  textbooks: Textbook[]
  references: Textbook[]
}

// ---------------------------------------------------------------------------
// Semester 7 Subjects — Extracted from PDF
// ---------------------------------------------------------------------------

export const SEMESTER_7_SUBJECTS: Semester7Subject[] = [
  // ──────────────────────────────────────────────────────────────────────
  // 1. Cryptography and Network Security (Theory)
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "cryptography-network-security",
    name: "Cryptography and Network Security",
    courseCode: "BTECHCSE701T",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "professional-elective",
    load: "03 Hrs",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    aims: [
      "To highlight the features of different technologies involved in Network Security.",
    ],
    prerequisites: "Mathematics, Algorithm, Networking",
    objectives: [
      "To develop the student's ability to understand the concept of security goals in various applications.",
      "To provide the students with some fundamental cryptographic mathematics used in various symmetric and asymmetric key cryptography.",
      "To develop the student's ability to analyze the cryptographic algorithms.",
      "To familiarize the student the need of security in computer networks.",
    ],
    courseOutcomes: [
      { code: "CO1", description: "Acquire knowledge about security goals, background of cryptographic mathematics and identification of its application." },
      { code: "CO2", description: "Understand, analyze and implement the symmetric key algorithm." },
      { code: "CO3", description: "Acquire knowledge about the background of mathematics of asymmetric key cryptography and understand and analyze asymmetric key encryption algorithms, digital signatures." },
      { code: "CO4", description: "Analyze the concept of message integrity and the algorithms for checking the integrity of data." },
      { code: "CO5", description: "Understand and analyze the existing cryptosystem used in networking." },
    ],
    units: [
      {
        number: 1,
        title: "Introduction to Cryptography",
        hours: 8,
        topics: [
          "Security goals, cryptographic attacks",
          "Mathematics of cryptography: modular arithmetic, Euclidean and extended Euclidean algorithm",
          "Traditional symmetric key ciphers: Monoalphabetic ciphers (addition and multiplication ciphers)",
          "Polyalphabetic ciphers: Vigenere's ciphers, Hill ciphers, Playfair ciphers",
        ],
      },
      {
        number: 2,
        title: "Symmetric Key Cryptography",
        hours: 7,
        topics: [
          "Block ciphers and its components",
          "Stream cipher, Blowfish, DES, AES, RC4",
          "Key distribution",
        ],
      },
      {
        number: 3,
        title: "Asymmetric Key Cryptography",
        hours: 7,
        topics: [
          "Euler's Phi-Function, Fermat's Little Theorem, Euler's theorem, Chinese remainder theorem",
          "Diffie-Hellman, RSA, ECC",
          "Entity authentication, Digital signature",
        ],
      },
      {
        number: 4,
        title: "Message Integrity and Authentication",
        hours: 7,
        topics: [
          "Authentication requirement, MAC, HMAC",
          "Cryptographic Hash Function: MD5, SHA",
          "User authentication, Kerberos",
        ],
      },
      {
        number: 5,
        title: "Network Security",
        hours: 7,
        topics: [
          "Key Management, PGP, IPSec, SSL",
          "Firewalls, Intrusion Detection",
          "Password management, Virus",
          "Virtual Private Network, Web Security",
        ],
      },
    ],
    textbooks: [
      { author: "William Stallings", title: "Cryptography and Network Security: Principles and Standards", edition: "7th Edition", publisher: "Prentice Hall India", year: 2017 },
      { author: "Behrouz A. Forouzan", title: "Cryptography and Network Security", edition: "2nd Edition", publisher: "McGraw-Hill Publication", year: 2010 },
    ],
    references: [
      { author: "Richard H. Baker", title: "Network Security", edition: "3rd Edition", publisher: "McGraw Hill International", year: 1996 },
      { author: "Bruce Schneier", title: "Applied Cryptography", edition: "2nd Edition", publisher: "John Wiley New York", year: 1996 },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────
  // 2. Cryptography and Network Security Lab (Practical)
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "cryptography-network-security-lab",
    name: "Cryptography and Network Security Lab",
    courseCode: "BTECHCSE701P",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "practical",
    load: "02 Hrs",
    credits: 1,
    marks: { total: 50, internal: 25, university: 25 },
    aims: [
      "To highlight the features of different technologies involved in Network Security.",
    ],
    prerequisites: "Mathematics, Algorithm, Networking",
    objectives: [
      "To develop the student's ability to understand the concept of security goals in various applications.",
      "To provide the students with some fundamental cryptographic mathematics used in various symmetric and asymmetric key cryptography.",
      "To develop the student's ability to analyze the cryptographic algorithms.",
      "To familiarize the student the need of security in computer networks.",
    ],
    courseOutcomes: [
      { code: "CO1", description: "Acquire knowledge about security goals, background of cryptographic mathematics and identification of its application." },
      { code: "CO2", description: "Understand, analyze and implement the symmetric key algorithm." },
      { code: "CO3", description: "Acquire knowledge about the background of mathematics of asymmetric key cryptography and understand and analyze asymmetric key encryption algorithms, digital signatures." },
      { code: "CO4", description: "Analyze the concept of message integrity and the algorithms for checking the integrity of data." },
      { code: "CO5", description: "Understand and analyze the existing cryptosystem used in networking." },
    ],
    units: [
      {
        number: 1,
        title: "Practical Exercises",
        hours: 0,
        topics: [
          "Minimum 10 Practicals based on given syllabus",
        ],
      },
    ],
    textbooks: [
      { author: "William Stallings", title: "Cryptography and Network Security: Principles and Standards", edition: "7th Edition", publisher: "Prentice Hall India", year: 2017 },
      { author: "Behrouz A. Forouzan", title: "Cryptography and Network Security", edition: "2nd Edition", publisher: "McGraw-Hill Publication", year: 2010 },
    ],
    references: [
      { author: "Richard H. Baker", title: "Network Security", edition: "3rd Edition", publisher: "McGraw Hill International", year: 1996 },
      { author: "Bruce Schneier", title: "Applied Cryptography", edition: "2nd Edition", publisher: "John Wiley New York", year: 1996 },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────
  // 3. Elective-IV: Deep Learning
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "deep-learning",
    name: "Deep Learning",
    courseCode: "BTECHCSE702T",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "professional-elective",
    load: "03 Hrs",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    aims: [],
    prerequisites: "",
    objectives: [
      "To introduce basic deep learning algorithms.",
      "To understand real world problem which will be solved by deep learning methods.",
      "To identify deep learning techniques suitable for a real world problem.",
    ],
    courseOutcomes: [
      { code: "CO1", description: "Understand basic of deep learning algorithms." },
      { code: "CO2", description: "Represent feedforward Neural Network." },
      { code: "CO3", description: "Evaluate the performance of different deep learning models with respect to the bias variance trade-off, overfitting and underfitting." },
      { code: "CO4", description: "Apply the convolution networks in context with real world problem solving." },
      { code: "CO5", description: "Apply recurrent neural networks in context with real world problem solving." },
    ],
    units: [
      {
        number: 1,
        title: "Basics of Deep Learning",
        hours: 8,
        topics: [
          "History of Deep Learning",
          "McCulloch Pitts Neuron, Thresholding Logic",
          "Perceptrons, Perceptron Learning Algorithm and Convergence",
          "Multilayer Perceptrons (MLPs), Representation Power of MLPs",
          "Sigmoid Neurons, Feed forward Neural Networks",
        ],
      },
      {
        number: 2,
        title: "Training of Feedforward Neural Network",
        hours: 7,
        topics: [
          "Representation Power of Feed forward Neural Networks",
          "Training of feed forward neural network",
          "Gradient Descent (GD), Momentum Based GD, Nesterov Accelerated GD",
          "Stochastic GD, AdaGrad, RMSProp, Adam",
        ],
      },
      {
        number: 3,
        title: "Optimization and Regularization",
        hours: 7,
        topics: [
          "Optimization Algorithm: Gradient Descent, Momentum Based GD, Nesterov Accelerated GD, Stochastic GD, AdaGrad, RMSProp, Adam",
          "Activation Function and Initialization Methods: Sigmoid, Tanh, ReLU, Xavier and He initialization",
          "Regularization: Bias and variance, Overfitting",
          "Hyperparameters tuning, L1 and L2 regularization",
          "Data Augmentation and early stopping, Parameter sharing and tying",
        ],
      },
      {
        number: 4,
        title: "Convolution Neural Network (CNN)",
        hours: 7,
        topics: [
          "Convolutional Operation, Pooling",
          "LeNet, AlexNet, ZF-Net, VGGNet, GoogLeNet, ResNet",
          "Visualizing Convolutional Neural Networks",
          "Guided Backpropagation",
        ],
      },
      {
        number: 5,
        title: "Recurrent Neural Network (RNN)",
        hours: 7,
        topics: [
          "Recurrent Neural Networks, Backpropagation through Time (BPTT)",
          "Vanishing and Exploding Gradients",
          "Long Short Term Memory (LSTM) Cells",
          "Gated Recurrent Units (GRUs)",
        ],
      },
    ],
    textbooks: [
      { author: "Sandro Skansi", title: "Introduction to Deep Learning", publisher: "Springer" },
      { author: "Charu C. Aggarwal", title: "Neural Networks and Deep Learning: A Textbook", publisher: "Springer", year: 2019 },
      { author: "Ian Goodfellow, Yoshua Bengio and Aaron Courville", title: "Deep Learning", publisher: "MIT Press", year: 2016 },
      { author: "Dr. S Lovelyn Rose, Dr. L Ashok Kumar, Dr. D Karthika Renuka", title: "Deep Learning using Python", publisher: "Wiley Publication" },
    ],
    references: [
      { author: "Yegnanarayana, B.", title: "Artificial Neural Networks", publisher: "PHI Learning Pvt. Ltd", year: 2009 },
      { author: "A. Ravindran, K. M. Ragsdell, and G. V. Reklaitis", title: "Engineering Optimization: Methods and Applications", publisher: "John Wiley & Sons, Inc.", year: 2016 },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────
  // 4. Elective IV: Optimization Technique
  // NOTE: Course code BTECHCSE702T as written in PDF (shared with Deep Learning)
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "optimization-technique",
    name: "Optimization Technique",
    courseCode: "BTECHCSE702T",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "professional-elective",
    load: "03 Hrs",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    aims: ["To understand the implementation of various data structures and algorithms."],
    prerequisites: "C Language",
    objectives: [
      "Ability to apply the theory of optimization methods and algorithms to develop and for solving various types of optimization problems.",
      "Ability to go in research by applying optimization techniques in problems of Engineering and Technology.",
    ],
    courseOutcomes: [
      { code: "CO1", description: "Explain the theoretical workings of the graphical, simplex and analytical methods for making effective decision on variables so as to optimize the objective function." },
      { code: "CO2", description: "Identify appropriate optimization method to solve complex problems involved in various industries." },
      { code: "CO3", description: "Demonstrate the optimized material distribution schedule using transportation model to minimize total distribution cost." },
      { code: "CO4", description: "Identify appropriate equipment replacement technique to be adopted to minimize maintenance cost by eliminating equipment break-down." },
      { code: "CO5", description: "Apply the knowledge of game theory concepts to articulate real-world competitive situations to identify strategic decisions to counter the consequences." },
    ],
    units: [
      {
        number: 1,
        title: "Introduction to Operation Research",
        hours: 8,
        topics: [
          "LP Formulations",
          "Graphical method for solving LPs with 2 variables",
          "Simplex method",
          "Duality theory in linear programming and applications",
          "Integer linear programming, dual simplex method",
        ],
      },
      {
        number: 2,
        title: "Dynamic Programming and Sequencing Models",
        hours: 7,
        topics: [
          "Dynamic Programming: Basic Concepts, Bellman's optimality principles",
          "Dynamic Programming approach in decision making problems, optimal subdivision problem",
          "Sequencing Models: Johnson's Algorithm for processing n jobs through 2 machines",
          "Algorithm for processing n jobs through 3 or more machines",
          "Processing 2 jobs through n machines",
        ],
      },
      {
        number: 3,
        title: "Project Management",
        hours: 7,
        topics: [
          "PERT and CPM: Project management origin and use",
          "Applications of PERT and CPM",
          "Project Network, Diagram representation",
          "Critical path calculation by network analysis and CPM",
          "Determination of floats",
          "Construction of time chart and resource labelling",
          "Project cost curve and crashing",
          "Project Evaluation and Review Technique (PERT)",
        ],
      },
      {
        number: 4,
        title: "Queuing Models",
        hours: 7,
        topics: [
          "Essential features of queuing systems",
          "Operating characteristics of queuing system",
          "Probability distribution in queuing systems",
          "Classification of queuing models",
          "Solution of queuing M/M/1: ∞/FCFS, M/M/1: N/FCFS, M/M/S: ∞/FCFS, M/M/S: N/FCFS",
        ],
      },
      {
        number: 5,
        title: "Inventory Models",
        hours: 7,
        topics: [
          "Introduction to the inventory problem",
          "Deterministic Models",
          "The classical EOQ (Economic Order Quantity) model",
          "Inventory models with deterministic demands (no shortage & shortage allowed)",
          "Inventory models with probabilistic demand",
          "Multi item deterministic models",
        ],
      },
    ],
    textbooks: [
      { author: "Gillet B.E.", title: "Introduction to Operation Research, Computer Oriented Algorithmic Approach", publisher: "Tata McGraw Hill Publishing Co. Ltd. New Delhi" },
      { author: "P.K. Gupta & D.S. Hira", title: "Operations Research", publisher: "S. Chand & Co" },
    ],
    references: [
      { author: "J.K. Sharma", title: "Operations Research: Theory and Applications", publisher: "Mac Millan" },
      { author: "S.D. Sharma", title: "Operations Research", publisher: "Kedar Nath Ram Nath, Meerut (UP)" },
      { author: "S.S. Rao", title: "Optimization Theory and Application", publisher: "Wiley Eastern" },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────
  // 5. Elective IV: Gaming Architecture
  // NOTE: Course code appears as "BTECHCSE7027" in OCR (likely BTECHCSE702T)
  // Stored exactly as OCR extracted — not corrected.
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "gaming-architecture",
    name: "Gaming Architecture",
    courseCode: "BTECHCSE702T",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "professional-elective",
    load: "03 Hrs",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    aims: ["To understand the concepts of Gaming Architecture"],
    prerequisites: "",
    objectives: [
      "Understand the concepts of Game design and development.",
      "Understand the processes, mechanics and issues in Game Design.",
      "Get exposed to the Core architectures of Game Programming.",
      "Know about Game Programming platforms, frameworks and engines. Learn to develop games.",
    ],
    courseOutcomes: [
      { code: "CO1", description: "Discuss the concepts of Game design and development." },
      { code: "CO2", description: "Design the processes, and use mechanics for game development." },
      { code: "CO3", description: "Explain the Core architectures of Game Programming." },
      { code: "CO4", description: "Use Game programming platforms, frameworks and engines." },
      { code: "CO5", description: "Create Interactive Games." },
    ],
    units: [
      {
        number: 1,
        title: "3D Graphics for Game Programming",
        hours: 8,
        topics: [
          "3D Transformations, Quaternions",
          "3D Modeling and Rendering, Ray Tracing",
          "Shader Models, Lighting, Color, Texturing",
          "Camera and Projections, Culling and Clipping",
          "Character Animation, Physics-based Simulation, Scene Graphs",
        ],
      },
      {
        number: 2,
        title: "Game Engine Design",
        hours: 7,
        topics: [
          "Game engine architecture, Engine support systems",
          "Resources and File Systems",
          "Game loop and real-time simulation",
          "Human Interface devices",
          "Collision and rigid body dynamics, Game profiling",
        ],
      },
      {
        number: 3,
        title: "Game Programming",
        hours: 7,
        topics: [
          "Application layer, Game logic, Game VIEWS",
          "Managing memory, controlling the main loop",
          "Loading and caching game data",
          "User Interface Management, Game Event Management",
        ],
      },
      {
        number: 4,
        title: "Gaming Platforms and Frameworks",
        hours: 7,
        topics: [
          "2D and 3D Game development using Flash, DirectX, Java, Python",
          "Game engines - Unity, DX Studio",
          "Development Process, Code Quality, Coding Priorities",
          "Debugging and Module Completion",
          "Initialization and the Main Loop, Game Loop, Cleanup",
        ],
      },
      {
        number: 5,
        title: "Game Resources and Development",
        hours: 7,
        topics: [
          "Loading and Caching Game Resources: Image and Audio Formats",
          "Compression, Resource Files, Resource File builder, Resource Cache",
          "3D Graphics and 3D Engines: 3D Graphics Pipeline, 3D Middleware",
          "Developing 2D and 3D interactive games using DirectX or Python",
          "Isometric and Tile Based Games, Puzzle games, Single Player games, Multi Player games",
          "Introduction to Augmented and Virtual Reality in game development",
        ],
      },
    ],
    textbooks: [
      { author: "Mike McShaffry and David Graham", title: "Game Coding Complete", edition: "4th Edition", publisher: "Cengage Learning, PTR", year: 2012 },
      { author: "Jason Gregory", title: "Game Engine Architecture", publisher: "CRC Press / A K Peters", year: 2009 },
      { author: "David H. Eberly", title: "3D Game Engine Design, Second Edition: A Practical Approach to Real-Time Computer Graphics", edition: "2nd Edition", publisher: "Morgan Kaufmann", year: 2006 },
      { author: "Radha Shankarmani, Saurabh Jain, Gaurang Sinha", title: "Game Architecture and Programming", publisher: "Kindle Edition" },
    ],
    references: [
      { author: "Ernest Adams and Andrew Rollings", title: "Fundamentals of Game Design", edition: "2nd Edition", publisher: "Prentice Hall New Riders", year: 2009 },
      { author: "Eric Lengyel", title: "Mathematics for 3D Game Programming and Computer Graphics", edition: "3rd Edition", publisher: "Course Technology PTR", year: 2011 },
      { author: "Jesse Schell", title: "The Art of Game Design: A book of lenses", edition: "1st Edition", publisher: "CRC Press", year: 2008 },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────
  // 6. Elective IV: Salesforce Technology
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "salesforce-technology",
    name: "Salesforce Technology",
    courseCode: "BTECHCSE702T",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "professional-elective",
    load: "03 Hrs",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    aims: ["To provide a comprehensive understanding of the Salesforce platform, its core features, and its various components."],
    prerequisites: "OOPS (Object Oriented Programming) or any programming language",
    objectives: [
      "To make learn how to create and customize objects, fields, and records; building workflows and automation processes.",
      "To learn designing and managing reports and dashboards; and utilizing the Salesforce AppExchange.",
      "To provide knowledge and hands-on experience in programming using Apex (Salesforce's proprietary programming language).",
    ],
    courseOutcomes: [
      { code: "CO1", description: "Develop skills in configuring and managing Salesforce orgs." },
      { code: "CO2", description: "Understanding Salesforce Data Management." },
      { code: "CO3", description: "Implementing automation, security and debugging data." },
      { code: "CO4", description: "Acquire programming skills in Apex, Salesforce's programming language." },
      { code: "CO5", description: "Enable to extend and customize Salesforce to meet specific business requirements." },
    ],
    units: [
      {
        number: 1,
        title: "Introduction to Salesforce",
        hours: 8,
        topics: [
          "Salesforce Platform Overview",
          "Salesforce Org setup and configuration",
          "Objects, Fields, and Records",
          "Customization and configuration",
        ],
      },
      {
        number: 2,
        title: "Data Management and Automation",
        hours: 7,
        topics: [
          "Data import and export",
          "Reports and dashboards",
          "Workflow rules and process builder",
          "AppExchange",
        ],
      },
      {
        number: 3,
        title: "Apex Programming",
        hours: 7,
        topics: [
          "Apex fundamentals",
          "Classes, objects, and methods",
          "Triggers and batch processing",
          "Testing and debugging",
        ],
      },
      {
        number: 4,
        title: "Salesforce Security and Automation",
        hours: 7,
        topics: [
          "Security model",
          "Profiles, roles, and sharing rules",
          "Validation rules",
          "Automation tools",
        ],
      },
      {
        number: 5,
        title: "Advanced Salesforce Development",
        hours: 7,
        topics: [
          "Lightning component framework",
          "Custom applications",
          "Integration concepts",
          "Best practices",
        ],
      },
    ],
    textbooks: [
      { author: "Siddhesh Kabe and Muhammad Ehsan Khan", title: "Salesforce Platform App Builder Certification Handbook", publisher: "Packt Publishing" },
      { author: "Paul Goodey", title: "Salesforce CRM: The Definitive Admin Handbook", publisher: "Packt Publishing" },
      { author: "Andrew Fawcett", title: "Force.com Enterprise Architecture", publisher: "Packt Publishing" },
    ],
    references: [
      { author: "Rakesh Gupta", title: "Mastering Salesforce CRM Administration", publisher: "Packt Publishing" },
      { author: "Mohith Shrivastava", title: "Salesforce Essentials for Administrators", publisher: "Packt Publishing" },
      { author: "Mohith Shrivastava", title: "Learning Salesforce Lightning Application Development", publisher: "Packt Publishing" },
      { author: "Jitendra Zaa", title: "Apex Design Patterns", publisher: "Packt Publishing" },
      { author: "Chamil Madusanka", title: "Mastering Apex Programming", publisher: "Packt Publishing" },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────
  // 7. Elective V: Natural Language Processing
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "natural-language-processing",
    name: "Natural Language Processing",
    courseCode: "BTECHCSE703T",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "professional-elective",
    load: "03 Hrs",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    aims: [],
    prerequisites: "",
    objectives: [
      "To introduce the basic concepts and applications of Natural Language Processing (NLP).",
      "To provide an understanding of the challenges in NLP and their solutions.",
      "To teach the different techniques and algorithms used in NLP, such as text classification, information retrieval and extraction, syntactic and semantic analysis, and deep learning models.",
      "To enable students to analyze text data and build NLP models.",
      "To equip students with the skills to evaluate and compare different NLP techniques and algorithms.",
    ],
    courseOutcomes: [
      { code: "CO1", description: "Understand the basic concepts and applications of Natural Language Processing (NLP)." },
      { code: "CO2", description: "Identify the challenges in NLP and evaluate the solutions to these challenges." },
      { code: "CO3", description: "Analyze and preprocess text data for NLP tasks." },
      { code: "CO4", description: "Apply different NLP techniques and algorithms such as text classification, information retrieval and extraction, syntactic and semantic analysis, and deep learning models." },
      { code: "CO5", description: "Evaluate and compare different NLP techniques and algorithms using appropriate metrics." },
    ],
    units: [
      {
        number: 1,
        title: "Introduction to NLP",
        hours: 8,
        topics: [
          "Definition and scope of NLP",
          "Historical overview and applications of NLP",
          "Challenges in NLP and their solutions",
          "Basic concepts in linguistics and language processing",
          "Text preprocessing and normalization",
        ],
      },
      {
        number: 2,
        title: "Language Models and Text Classification",
        hours: 7,
        topics: [
          "Language modeling and n-gram models",
          "Classification and categorization of text data",
          "Text classification algorithms: Naive Bayes, Decision Trees, Support Vector Machines (SVM)",
          "Evaluation measures for text classification",
        ],
      },
      {
        number: 3,
        title: "Information Retrieval and Extraction",
        hours: 7,
        topics: [
          "Information retrieval models: vector space model and probabilistic model",
          "Retrieval of relevant documents using query expansion",
          "Named Entity Recognition (NER)",
          "Relation Extraction and Open Information Extraction (OIE)",
        ],
      },
      {
        number: 4,
        title: "Syntactic and Semantic Analysis",
        hours: 7,
        topics: [
          "Parts of Speech (POS) tagging and parsing",
          "Dependency Parsing",
          "Semantic Analysis and Sentiment Analysis",
          "Word Embeddings and Semantic Similarity",
        ],
      },
      {
        number: 5,
        title: "Advanced Topics in NLP",
        hours: 7,
        topics: [
          "Neural Network models for NLP tasks",
          "Deep-Learning models for NLP tasks",
          "Natural Language Generation (NLG)",
          "Dialogue Systems and Chatbots",
        ],
      },
    ],
    textbooks: [
      { author: "Daniel Jurafsky and James H. Martin", title: "Speech and Language Processing" },
      { author: "Jacob Eisenstein", title: "Natural Language Processing" },
    ],
    references: [
      { author: "Christopher D. Manning and Hinrich Schütze", title: "Foundations of Statistical Natural Language Processing" },
      { author: "Steven Bird, Ewan Klein, and Edward Loper", title: "Natural Language Processing with Python" },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────
  // 8. Elective V: Big Data Analytics
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "big-data-analytics",
    name: "Big Data Analytics",
    courseCode: "BTECHCSE703T",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "professional-elective",
    load: "03 Hrs",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    aims: [],
    prerequisites: "Should have knowledge of Programming Language (Java preferably), Practice of SQL (queries and sub queries), exposure to Linux Environment.",
    objectives: [
      "Student should able to learn and understand the basic concept, characteristics and application of Big Data.",
      "To learn Concept of Distributed system with Apache Hadoop.",
      "To learn application of Hadoop to solve real world problem.",
    ],
    courseOutcomes: [
      { code: "CO1", description: "Understand Concept, characteristics, types of big data." },
      { code: "CO2", description: "Build and maintain reliable, scalable, distributed systems with Apache Hadoop." },
      { code: "CO3", description: "Apply Hadoop ecosystem components to solve real world problems." },
      { code: "CO4", description: "Apply machine learning algorithm for big data analysis." },
      { code: "CO5", description: "Implement Big Data Activities using Hive." },
    ],
    units: [
      {
        number: 1,
        title: "Introduction to Big Data",
        hours: 8,
        topics: [
          "Data, Characteristics of data and Types of digital data: Unstructured, Semi-structured and Structured",
          "Sources of data, working with unstructured data",
          "Evolution and Definition of big data",
          "Characteristics and Need of big data, Challenges of big data",
          "Data environment versus big data environment",
          "Big Data Analysis Life Cycle",
        ],
      },
      {
        number: 2,
        title: "Big Data Analytics Tools and Technologies",
        hours: 7,
        topics: [
          "Overview of business intelligence",
          "Characteristics and need of big data analytics",
          "Classification of analytics",
          "Challenges to big data analytics",
          "Analytical operations: Associations rules, classifications, clustering, Mahout ML",
        ],
      },
      {
        number: 3,
        title: "Hadoop Foundation for Analytics",
        hours: 7,
        topics: [
          "Features, Hadoop ecosystems",
          "Evolution of Hadoop architectures: Hadoop 1.0, Hadoop 2.0, Hadoop 3.0",
          "Key aspects and Components of Hadoop 3.0",
          "Hadoop Technology Stack: Hive, Pig, Zookeeper, Sqoop, Oozie, Flume",
        ],
      },
      {
        number: 4,
        title: "MapReduce and YARN Framework",
        hours: 7,
        topics: [
          "Introduction to MapReduce",
          "Processing data with MapReduce",
          "Introduction to YARN, Components of YARN",
          "Data serialization and Working with common serialization formats",
          "Big data serialization formats",
        ],
      },
      {
        number: 5,
        title: "NoSQL Databases",
        hours: 7,
        topics: [
          "Schema-less Models, Increasing Flexibility for Data Manipulation",
          "Key Value Stores, Document Stores, Tabular Stores, Object Data Stores",
          "Hive, Sharding, HBase",
          "Analyzing big data NoSQL Database Architectures",
        ],
      },
    ],
    textbooks: [
      { author: "Tom White", title: "Hadoop: The Definitive Guide", edition: "3rd Edition", publisher: "O'Reilly Media", year: 2012 },
      { author: "Seema Acharya, Subhasini Chellappan", title: "Big Data Analytics", publisher: "Wiley", year: 2015 },
      { author: "Michael Minelli, Michele Chambers, Ambiga Dhira", title: "Big Data, Big Data Analytics" },
      { author: "David Loshin", title: "Big Data Analytics: From Strategic Planning to Enterprise Integration with Tools, Techniques, NoSQL, and Graph", publisher: "Morgan Kaufmann/Elsevier Publishers", year: 2013 },
    ],
    references: [
      { author: "Michael Berthold, David J. Hand", title: "Intelligent Data Analysis", publisher: "Springer", year: 2007 },
      { author: "Jay Liebowitz", title: "Big Data and Business Analytics", publisher: "Auerbach Publications. CRC Press", year: 2013 },
      { author: "Tom Plunkett, Mark Hornick", title: "Using R to Unlock the Value of Big Data: Big Data Analytics with Oracle R Enterprise and Oracle R Connector for Hadoop", publisher: "McGraw-Hill/Osborne Media", year: 2013 },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────
  // 9. Elective V: Mobile Computing
  // NOTE: Course code appears as "BTECHCSE7031" in OCR (likely BTECHCSE703T)
  // Stored exactly as OCR extracted — not corrected.
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "mobile-computing",
    name: "Mobile Computing",
    courseCode: "BTECHCSE703T",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "professional-elective",
    load: "03 Hrs",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    aims: [],
    prerequisites: "Computer Networks",
    objectives: [
      "To study Wireless Communication with Cellular system Model.",
      "To study GSM system with Radio, Network Switching and Operation subsystem.",
      "To learn Wireless LAN with MAC Layer.",
      "To study Mobile MANET with WAP protocol.",
    ],
    courseOutcomes: [
      { code: "CO1", description: "To Understand the basic concepts of Wireless Communication with Cellular system." },
      { code: "CO2", description: "To learn about GSM System with Cell layout, Radio, Network Switching and Operation subsystem, HLR & VLR." },
      { code: "CO3", description: "To learn Wireless LAN with its Architecture and MAC Layer." },
      { code: "CO4", description: "To learn Mobile IP, Dynamic Host Configuration Protocol, Mobile Ad hoc Networks." },
      { code: "CO5", description: "To learn about TCP over Wireless Networks with Wireless Application protocol." },
    ],
    units: [
      {
        number: 1,
        title: "Introduction to Mobile Computing",
        hours: 8,
        topics: [
          "Features of Wireless Communication, Applications of Wireless Communication",
          "A simplified Reference Model in Mobile Computing",
          "Cellular system Infrastructure with generic Block diagram",
          "Frequency reuse",
          "Medium Access Control (Wireless): Motivation for a specialized MAC",
          "Hidden and exposed terminals, near and far terminals",
          "Wireless Network over Wired Network",
        ],
      },
      {
        number: 2,
        title: "GSM System",
        hours: 7,
        topics: [
          "Introduction to GSM system: Mobile Services",
          "GSM Architecture, GSM operational and technical requirements",
          "Cell layout and frequency planning",
          "GSM radio subsystem",
          "Network and Switching Subsystem, Operation subsystem",
          "Echo canceller, Localization and calling, Handovers",
        ],
      },
      {
        number: 3,
        title: "Wireless LAN",
        hours: 7,
        topics: [
          "Advantages of Wireless LAN, Applications",
          "IEEE 802.11 standards",
          "System Architecture, protocol architecture",
          "Physical layer, medium access control layer",
          "MAC management",
          "Mobile Agents, Requirement for mobile agent system",
          "Bluetooth, Roaming",
        ],
      },
      {
        number: 4,
        title: "Mobile Network Layer",
        hours: 7,
        topics: [
          "Mobile IP, IP Packet delivery",
          "Dynamic Host Configuration Protocol (DHCP)",
          "Mobile Ad hoc Networks (MANETs): Overview, Properties",
          "Routing: DSDV, DSR, AODV & Hybrid Routing Protocol",
        ],
      },
      {
        number: 5,
        title: "Mobile Transport Layer",
        hours: 7,
        topics: [
          "Traditional TCP, Indirect TCP, Snooping TCP",
          "Selective retransmission",
          "Transaction oriented TCP",
          "Wireless Application Protocol (WAP)",
          "Architecture, Wireless datagram protocol",
        ],
      },
    ],
    textbooks: [
      { author: "Jochen Schiller", title: "Mobile Communications", edition: "2nd Edition", publisher: "Pearson", year: 2006 },
      { author: "Raksha Shende", title: "Mobile Computing for beginners", publisher: "Arizona Business Alliance", year: 2012 },
      { author: "Ivan Stojmenovic", title: "Handbook of Wireless Networks and Mobile Computing", publisher: "Wiley", year: 2002 },
    ],
    references: [
      { author: "Adelstein, Frank, Gupta and Sandeep KS", title: "Fundamentals of Mobile and Pervasive Computing", publisher: "McGraw-Hill", year: 2005 },
      { author: "Hansmann, Merk and Nicklous, Stober", title: "Principles of Mobile Computing", edition: "2nd Edition", publisher: "Springer", year: 2003 },
      { author: "T. Shivakami, Annaji M. Kuthe", title: "Mobile Communication", publisher: "Scientific International Publishing House", year: 2022 },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────
  // 10. Open Elective II: Python Programming
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "python-programming",
    name: "Python Programming",
    courseCode: "BTECHCSE704T",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "open-elective",
    load: "03 Hrs",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    aims: [],
    prerequisites: "C Language",
    objectives: [
      "To understand the fundamentals of Python programming language.",
      "To develop problem-solving and programming skills using Python.",
      "To use Python in different applications such as web development, data analysis, and artificial intelligence.",
    ],
    courseOutcomes: [
      { code: "CO1", description: "Develop programming skills in Python programming language." },
      { code: "CO2", description: "Implement object-oriented programming concepts using Python." },
      { code: "CO3", description: "Utilize Python libraries for data analysis and visualization." },
      { code: "CO4", description: "Develop web applications using Flask framework." },
      { code: "CO5", description: "Apply machine learning concepts using Scikit-Learn." },
    ],
    units: [
      {
        number: 1,
        title: "Introduction to Python Programming",
        hours: 8,
        topics: [
          "Overview of Python programming language",
          "Variables, data types, and operators",
          "Conditional statements and loops",
          "Functions and modules",
        ],
      },
      {
        number: 2,
        title: "Object-Oriented Programming in Python",
        hours: 7,
        topics: [
          "Object-oriented programming concepts",
          "Classes, objects, and methods",
          "Inheritance and polymorphism",
        ],
      },
      {
        number: 3,
        title: "Python Libraries for Data Analysis",
        hours: 7,
        topics: [
          "Introduction to NumPy and Pandas",
          "Data manipulation with NumPy and Pandas",
          "Data visualization with Matplotlib and Seaborn",
        ],
      },
      {
        number: 4,
        title: "Web Development with Flask",
        hours: 7,
        topics: [
          "Introduction to Flask framework",
          "Creating web applications using Flask",
          "Flask extensions for database integration",
        ],
      },
      {
        number: 5,
        title: "Introduction to Machine Learning with Python",
        hours: 7,
        topics: [
          "Introduction to Scikit-Learn",
          "Supervised and unsupervised learning",
          "Classification and regression algorithms",
        ],
      },
    ],
    textbooks: [
      { author: "Charles Severance", title: "Python for Everybody: Exploring Data in Python 3" },
      { author: "Eric Matthes", title: "Python Crash Course, 2nd Edition: A Hands-On, Project-Based Introduction to Programming" },
    ],
    references: [
      { author: "Mark Lutz", title: "Learning Python, 5th Edition" },
      { author: "Jake VanderPlas", title: "Python Data Science Handbook: Essential Tools for Working with Data" },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────
  // 11. Open Elective II: Java Programming
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "java-programming",
    name: "Java Programming",
    courseCode: "BTECHCSE704T",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "open-elective",
    load: "03 Hrs",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    aims: [],
    prerequisites: "C Language",
    objectives: [
      "To introduce the concepts of Java programming language and its application in software development.",
      "To develop a sound understanding of Java programming constructs such as variables, operators, control statements, loops, and arrays.",
      "To provide students with a strong foundation in object-oriented programming concepts such as inheritance, polymorphism, encapsulation, and abstraction.",
      "To enable students to create and use classes, objects, and methods in Java programs.",
      "To teach students how to handle exceptions and use various input/output techniques in Java programs.",
    ],
    courseOutcomes: [
      { code: "CO1", description: "Understand the fundamentals of Java programming language and its application in software development." },
      { code: "CO2", description: "Implement Java programming constructs such as variables, operators, control statements, loops, and arrays." },
      { code: "CO3", description: "Design and implement object-oriented programs using inheritance, polymorphism, encapsulation, and abstraction concepts in Java." },
      { code: "CO4", description: "Create and use classes, objects, and methods in Java programs." },
      { code: "CO5", description: "Handle exceptions and use input/output techniques in Java programs." },
    ],
    units: [
      {
        number: 1,
        title: "Introduction to Java Programming",
        hours: 8,
        topics: [
          "Introduction to Java programming language",
          "Java Virtual Machine (JVM), Java Development Kit (JDK)",
          "Overview of Java programming environment",
          "Simple Java program and its execution",
        ],
      },
      {
        number: 2,
        title: "Java Programming Constructs",
        hours: 7,
        topics: [
          "Variables and data types",
          "Operators and expressions",
          "Control statements: if-else, switch, for, while, do-while",
          "Arrays: single-dimensional and multi-dimensional arrays",
          "Strings and string manipulation",
        ],
      },
      {
        number: 3,
        title: "Object-Oriented Programming Concepts in Java",
        hours: 7,
        topics: [
          "Classes and objects",
          "Methods and constructors",
          "Inheritance: single and multilevel inheritance",
          "Polymorphism: method overloading and overriding",
          "Encapsulation and abstraction",
        ],
      },
      {
        number: 4,
        title: "Handling Exceptions in Java",
        hours: 7,
        topics: [
          "Exception handling: try-catch, throw, throws",
          "Exception hierarchy in Java",
          "Checked and unchecked exceptions",
          "Creating custom exceptions",
        ],
      },
      {
        number: 5,
        title: "Input/Output Techniques in Java",
        hours: 7,
        topics: [
          "File handling in Java",
          "Reading and writing data using streams",
          "Serialization and deserialization",
          "Networking programming in Java: sockets and URLs",
        ],
      },
    ],
    textbooks: [
      { author: "Herbert Schildt", title: "Java: The Complete Reference", edition: "11th Edition", publisher: "McGraw Hill Education", year: 2018 },
      { author: "Kathy Sierra and Bert Bates", title: "Head First Java" },
    ],
    references: [
      { author: "Cay S. Horstmann and Gary Cornell", title: "Core Java Volume I — Fundamentals", edition: "11th Edition", publisher: "Prentice Hall", year: 2018 },
      { author: "Paul Deitel and Harvey Deitel", title: "Java How To Program", edition: "11th Edition", publisher: "Pearson Education", year: 2017 },
    ],
  },

  // ──────────────────────────────────────────────────────────────────────
  // 12. Open Elective II: Basics of Database Management System
  // ──────────────────────────────────────────────────────────────────────
  {
    id: "basics-dbms",
    name: "Basics of Database Management System",
    courseCode: "BTECHCSE704T",
    courseCodeSource: "RTMNU Sem 7 PDF",
    category: "open-elective",
    load: "03 Hrs",
    credits: 3,
    marks: { total: 100, internal: 30, university: 70 },
    aims: ["To understand basic concepts of Database Management System."],
    prerequisites: "NIL",
    objectives: [
      "To introduce a general idea of a database management system.",
      "To develop skills to implement real life applications that involve database handling.",
      "To provide opportunities in subject areas of data handling and managing techniques.",
    ],
    courseOutcomes: [
      { code: "CO1", description: "Understand the basics of DBMS to analyze an information problem in the form of an Entity relation diagram and design an appropriate data model for it." },
      { code: "CO2", description: "Demonstrate basics of File organizations and its types." },
      { code: "CO3", description: "Interpret functional dependencies and various normalization forms." },
      { code: "CO4", description: "Perform basic transaction processing and management." },
      { code: "CO5", description: "Demonstrate SQL queries to perform CRUD (Create, Retrieve, Update, Delete) operations on database." },
    ],
    units: [
      {
        number: 1,
        title: "Introduction to DBMS",
        hours: 8,
        topics: [
          "Purpose of Database Systems, Database systems Applications",
          "View of data, Database Languages",
          "Database system structure, data methods",
          "Database Design & ER Model: Entity, Attributes, Relationships, Constraints, Keys",
          "Design Process, ER Models, E-R Diagram",
        ],
      },
      {
        number: 2,
        title: "File Organizations and Indexing",
        hours: 7,
        topics: [
          "File organizations and its types",
          "Indexing, types of indexing",
          "Hashing, hashing techniques",
        ],
      },
      {
        number: 3,
        title: "Normalization",
        hours: 7,
        topics: [
          "Functional Dependency (FD) — data integrity rules",
          "Functional dependency, need of normalization",
          "First normal form, Second normal form, Third normal form",
        ],
      },
      {
        number: 4,
        title: "Database Transaction Processing",
        hours: 7,
        topics: [
          "Transaction system concepts",
          "Desirable properties (ACID) of transactions",
          "Schedules, serializability of schedules",
          "Concurrency control, recoverability and Deadlock handling",
        ],
      },
      {
        number: 5,
        title: "SQL Concepts",
        hours: 7,
        topics: [
          "Basics of SQL, DDL, DML, DCL",
          "Structure: creation, alteration, defining constraints",
          "Functions: aggregate functions, Built-in functions (numeric, date, string)",
          "Set operations",
          "Use of GROUP BY, HAVING, ORDER BY",
          "Join and its types, EXIST, ANY, ALL",
        ],
      },
    ],
    textbooks: [
      { author: "Abraham Silberschatz, Henry F. Korth and S. Sudarshan", title: "Database System Concepts", edition: "4th Edition", publisher: "McGraw Hill", year: 2010 },
      { author: "Ramez Elmasri and Shamkant B. Navathe", title: "Fundamentals of Database Systems", edition: "5th Edition", publisher: "Pearson Education", year: 2008 },
      { author: "Raghu Ramakrishnan and Johannes Gehrke", title: "Database Management Systems", edition: "3rd Edition", publisher: "McGraw Hill" },
    ],
    references: [
      { author: "Peter Rob and Carlos Coronel", title: "Database Systems: Design, Implementation and Management", edition: "7th Edition", publisher: "Cengage Learning", year: 2007 },
    ],
  },
]
