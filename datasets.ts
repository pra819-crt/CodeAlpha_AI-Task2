import { DatasetTopic } from "../types";

export const SEED_DATASETS: DatasetTopic[] = [
  {
    id: "ai-studio",
    name: "AI Studio & Gemini",
    icon: "Sparkles",
    description: "Official FAQs regarding Google AI Studio developer platforms, api keys, and Gemini models.",
    faqs: [
      {
        id: "ai-1",
        category: "Getting Started",
        question: "How do I get an API key for Google AI Studio?",
        answer: "You can obtain a Gemini API key by visiting Google AI Studio (ai.studio.google.com) and clicking on the **'Get API Key'** button. There, you can create a key within a new Google Cloud project or bind it to an existing project."
      },
      {
        id: "ai-2",
        category: "Pricing & Plans",
        question: "Is the Gemini API free to use?",
        answer: "Yes, Google AI Studio offers a generous **free tier** for prototyping, which allows a limited number of requests per minute (RPM) and requests per day (RPD). To run production workloads without rate limit throttling, you can enable billing in your Google Cloud platform."
      },
      {
        id: "ai-3",
        category: "Models",
        question: "What is the difference between Gemini Flash and Gemini Pro?",
        answer: "Gemini **Flash** (such as `gemini-3.5-flash`) is optimized for speed, low-latency, and cost efficiency, making it perfect for real-time chatbots, translation, and high-frequency tasks. Gemini **Pro** (such as `gemini-3.1-pro-preview`) is designed for complex reasoning, multi-step coding, advanced mathematical calculations, and deep analysis."
      },
      {
        id: "ai-4",
        category: "Developer Integrations",
        question: "How can I integrate Gemini API into a Node.js project?",
        answer: "You should install the modern SDK with `npm install @google/genai`. Initialize the genai client using: `import { GoogleGenAI } from '@google/genai'; const ai = new GoogleGenAI({ apiKey });` and invoke generateContent: `const response = await ai.models.generateContent({ model: 'gemini-3.5-flash', contents: 'Your Prompt' });`"
      },
      {
        id: "ai-5",
        category: "Privacy & Data",
        question: "Does Google use my uploaded prompt data to train models?",
        answer: "When using the **paid tier** of Gemini API (via Google Cloud Vertex AI or paid AI Studio plans), Google does not use your prompts or completions to train Google models. In the **free tier**, interactions may be stored and reviewed by human annotators to improve product quality."
      }
    ]
  },
  {
    id: "space-hq",
    name: "Cosmic Space Program",
    icon: "Rocket",
    description: "Explore questions about space exploration, rocket telemetry, mars missions, and planets.",
    faqs: [
      {
        id: "sp-1",
        category: "Mars",
        question: "How long does it take to travel to Mars?",
        answer: "With our current rocket propulsion systems, a one-way trip to Mars typically takes between **6 to 9 months** (approximately 150 to 300 days) depending on planetary alignment, launcher launch velocity, and orbital trajectory."
      },
      {
        id: "sp-2",
        category: "Planets",
        question: "What is the hottest planet in our solar system?",
        answer: "Although Mercury is closer to the Sun, **Venus** is the hottest planet in our solar system. Its dense atmosphere of carbon dioxide traps intense heat in a runaway greenhouse effect, causing surface temperatures of about 465°C (900°F)—hot enough to melt lead!"
      },
      {
        id: "sp-3",
        category: "Rockets",
        question: "What fuel do modern rockets use to escape Earth orbit?",
        answer: "Modern rockets utilize various propellant combinations. Many high-performance launchers (like SpaceX Starship) use **Liquid Methane and Liquid Oxygen (Methalox)**. Others use **Liquid Hydrogen and Liquid Oxygen (Hydrolox)**, or highly refined kerosene like RP-1."
      },
      {
        id: "sp-4",
        category: "Astronomy",
        question: "What is a light-year, and how is it calculated?",
        answer: "A **light-year** is a unit of astronomical distance, representing the total distance that light travels in a single vacuum year. It is equivalent to roughly **9.46 trillion kilometers** (or about 5.88 trillion miles)."
      },
      {
        id: "sp-5",
        category: "Gravity",
        question: "Is there gravity in interstellar space or orbit?",
        answer: "Yes, gravity exists everywhere in space. Astronauts in Earth orbit float not because there is no gravity, but because they are in a constant state of **free-fall** around the Earth, which generates the feedback of weightlessness (microgravity)."
      }
    ]
  },
  {
    id: "pizzeria",
    name: "Luigi's Gourmet Pizza Store",
    icon: "Pizza",
    description: "Menu listings, delivery charges, vegan options, operational timings, and ordering queries.",
    faqs: [
      {
        id: "pz-1",
        category: "Delivery",
        question: "What are your delivery hours and charges?",
        answer: "We deliver daily from **11:00 AM to 11:00 PM**. Standard local delivery is free for orders exceeding $25. For smaller orders under $25, we charge a flat local service fee of **$3.99**."
      },
      {
        id: "pz-2",
        category: "Vegan Options",
        question: "Do you offer gluten-free crusts or vegan cheese?",
        answer: "Absolutely! We offer custom crispy **gluten-free crusts** for an extra $2.00 (available on medium pizzas). We also offer premium **Daiya mozzarella vegan cheese** alternatives at no extra cost upon request!"
      },
      {
        id: "pz-3",
        category: "Best Sellers",
        question: "What is your absolute best-selling signature pizza?",
        answer: "Our absolute best seller is the **'Smoky Truffle Garden'** pizza! It is built on standard sourdough, layered with locally sourced wild forest mushrooms, fresh mozzarella, caramelized spring onions, and drizzled with white truffle-oil."
      },
      {
        id: "pz-4",
        category: "Catering",
        question: "Do you offer large-scale catering discounts for events?",
        answer: "Yes! For large office events, parties, or gatherings, we offer custom catering tiers: **10% off** for orders over $150, and **20% off** for major orders over $300. Please contact our catering desk at least 24 hours in advance."
      }
    ]
  }
];
