import { createClient } from "@supabase/supabase-js";
import type { HeroContent, AboutContent, HomepageContent } from "../types/hompage";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!
);

export const FALLBACK_HERO: HeroContent = {
  sub_title: "Next-Gen Engagement",
  title: "Evolving Customer Journeys: Better Customer Experience",
  cta_text: "Talk To AI Expert",
  cta_href: "/contact",
  video_url: "https://youtu.be/WUB2pSkwN2M",

  images: [
    "/images/hero-banners/banner-1.jpeg",
    "/images/hero-banners/banner-2.jpeg",
    "/images/hero-banners/banner-3.jpeg",
    "/images/hero-banners/banner-4.jpeg",
    "/images/hero-banners/banner-5.jpeg",
    "/images/hero-banners/banner-6.jpeg",
  ],

  stats: [
    { number: "100K+", label: "Agents Enabled" },
    { number: "100", label: "Business Transformed" },
    { number: "97%", label: "Customer Retention" },
  ],
};

export const FALLBACK_ABOUT: AboutContent = {
  tabs: [
    {
      id: "about-tab-1",
      nav_label: "Who We Are",
      image: "/images/about-tab-img.png",
      sub_title: "About Us",
      title: "AI-Powered Customer Experience Experts",
      description:
        "We help businesses transform customer engagement using AI-driven automation, conversational intelligence, and data insights. Our solutions improve customer journeys, increase retention, and drive measurable growth.",
      list_items: [
        "AI-powered CX automation",
        "Omnichannel customer engagement",
        "Scalable enterprise solutions",
        "Data-driven decision making",
      ],
      cta_text: "Know More",
      cta_href: "/about",
    },

    {
      id: "about-tab-2",
      nav_label: "Our Mission",
      image: "/images/about-tab-img-2.png",
      sub_title: "Our Mission",
      title: "Transforming Businesses Through Intelligent Automation",
      description:
        "Our mission is to empower organizations with AI technologies that streamline operations, enhance customer satisfaction, and unlock new growth opportunities.",
      list_items: [
        "Automate customer support with AI agents",
        "Improve operational efficiency",
        "Deliver personalized customer experiences",
        "Enable data-backed business strategies",
      ],
      cta_text: "Know More",
      cta_href: "/about",
    },

    {
      id: "about-tab-3",
      nav_label: "Our Vision",
      image: "/images/about-tab-img-3.png",
      sub_title: "Our Vision",
      title: "Building the Future of AI Conversations",
      description:
        "We envision a world where businesses and customers interact seamlessly through intelligent, context-aware AI conversations that feel natural, efficient, and impactful.",
      list_items: [
        "Next-gen conversational AI",
        "Context-aware intelligent agents",
        "Seamless human + AI collaboration",
        "Future-ready customer engagement",
      ],
      cta_text: "Know More",
      cta_href: "/about",
    },
  ],
};

export const workProcessData = [
  {
    id: 1,
    title: "Assess & Strategize",
    description:
      "We analyze your customer journey and tech stack to build a custom AI blueprint aligned with your KPIs.",
   image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
  },
  {
    id: 2,
    title: "Deploy & Integrate",
    description:
      "Our team embeds Generative AI solutions directly into your CRM and workflows for a seamless Day 1 launch.",
    image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
  },
  {
    id: 3,
    title: "Optimize & Scale",
    description:
      "Through continuous NLP training and real-time analytics, we refine AI performance for improved ROI and customer satisfaction.",
    image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d",
  },
];
export const clientsData = [
  { id: 1, name: "Axis Bank", logo: "https://exato.ai/Axis-Bank.jpeg" },
  { id: 2, name: "Bank of India", logo: "https://exato.ai/2-Bank-of-India-p-500.jpeg" },
  { id: 3, name: "Citi Bank", logo: "https://exato.ai/4-Citi-Bank-p-500.jpeg" },
  { id: 4, name: "DSP BlackRock", logo: "https://exato.ai/5-DSP-BlackRock-Mutual-Fund-p-500.jpeg" },
  { id: 5, name: "Edelweiss", logo: "https://exato.ai/6-Edelweiss-p-500.jpeg" },
  { id: 6, name: "ICICI Securities", logo: "https://exato.ai/7-ICICI-Securities-p-500 (1).jpeg" },
  { id: 7, name: "IDFC Bank", logo: "https://exato.ai/8-IDFC-Bank-p-500.jpeg" },
  { id: 8, name: "JM Financial", logo: "https://exato.ai/9-JM-Financial-p-500.jpeg" },
  { id: 9, name: "Kotak Mahindra Bank", logo: "https://exato.ai/10-Kotak-Mahindra-Bank-p-500.jpeg" },
  { id: 10, name: "Mirae Asset", logo: "https://exato.ai/11-Mirae-Asset-p-500.jpeg" },
  { id: 11, name: "OCBC Bank", logo: "https://exato.ai/12-OCBC-Bank-p-500.jpeg" },
  { id: 12, name: "Reliance Capital", logo: "https://exato.ai/13-Reliance-Capital-p-500.jpeg" },
  { id: 13, name: "SBI Mutual Fund", logo: "https://exato.ai/14-SBI-Mutual-Fund-p-500.jpeg" },
  { id: 14, name: "SBM Bank", logo: "https://exato.ai/15-SBM-Bank-p-500.jpeg" },
  { id: 15, name: "TATA Capital", logo: "https://exato.ai/16-TATA-Capital-p-500.jpeg" },
];
const faqData = [
  {
    question: "What is CXaaS?",
    answer:
      "CXaaS stands for Customer Experience as a Service. It is our comprehensive model that combines technology (like CCaaS and AI) with strategic consulting to manage the entire customer journey.",
  },
  {
    question: "How does your AI handle complex customer queries?",
    answer:
      "We use Generative AI and advanced NLP engines that go beyond predefined scripts. This allows our systems to understand context and provide human-like, dynamic responses.",
  },
  {
    question: "Can your solutions integrate with our existing CRM?",
    answer:
      'Yes. We specialize in "Ecosystem Integration," creating technological bridges (CTI and WFM connectors) that allow our tools to communicate seamlessly with your existing software.',
  },
  {
    question: "What industries do you serve?",
    answer:
      "We have deep expertise in BFSI (Banking/Insurance), Healthcare, Retail, Telecom, Manufacturing, and the IT/BPO sectors.",
  },
  {
    question: "Do you offer support after implementation?",
    answer:
      'Absolutely. We provide "Ongoing Monitoring and Support," including 24/7 technical assistance and performance audits to ensure your systems remain optimized.',
  },
];

// why choose us data 
const fallbackData = {
  subtitle: "Why Choose Us",
  title: "We Position Ourselves as an Experience Integrator",
  video_url: "https://youtu.be/GGf1JjSAKP4",
  image_url: "/images/why-choose-us.png",
  points: [
    {
      title: "Cutting-Edge Technology",
      description:
        "Our solutions are powered by advanced LLM models, Generative AI, and NLP engines, ensuring conversations are context-aware and natural.",
      icon: "technology",
    },
    {
      title: "Industry-Focused Approach",
      description:
        "We provide consulting-led solutions tailored to sectors like BFSI, Healthcare, Retail, and Telecom.",
      icon: "industry",
    },
    {
      title: "Proven Scale & Global Presence",
      description:
        "Serving 150+ enterprise customers across USA, Singapore, and India, managing over 100,000 agent licenses globally.",
      icon: "global",
    },
  ],
};