import { VectorLayer } from "../types";
import buildFintech from "./templates/fintech";
import buildFitness from "./templates/fitness";
import buildSocial from "./templates/social";
import buildEcommerce from "./templates/ecommerce";
import buildTravel from "./templates/travel";
import buildFood from "./templates/food";
import buildMusic from "./templates/music";
import buildSaaS from "./templates/saas";
import buildCrypto from "./templates/crypto";
import buildEducation from "./templates/education";
import buildAIChat from "./templates/aiChat";
import buildRealEstate from "./templates/realEstate";
import buildHealthcare from "./templates/healthcare";
import buildDesignSystem from "./templates/designSystem";

export interface RemixTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  accent: string;
  icon: string;
  layers: VectorLayer[];
}

export const REMIX_TEMPLATES: RemixTemplate[] = [
  {
    id: "fintech",
    name: "Fintech Banking",
    description: "Banking & finance dashboard with cards, transfers and insights",
    category: "Finance",
    accent: "#10B981",
    icon: "wallet",
    layers: buildFintech(),
  },
  {
    id: "fitness",
    name: "Fitness Tracker",
    description: "Workout logging, stats and daily goal tracking",
    category: "Health",
    accent: "#8B5CF6",
    icon: "activity",
    layers: buildFitness(),
  },
  {
    id: "social",
    name: "Social Feed",
    description: "Social networking feed, messages and profile",
    category: "Social",
    accent: "#EC4899",
    icon: "users",
    layers: buildSocial(),
  },
  {
    id: "ecommerce",
    name: "E-commerce Store",
    description: "Shopping experience with product, cart and checkout",
    category: "Shopping",
    accent: "#F97316",
    icon: "shopping-bag",
    layers: buildEcommerce(),
  },
  {
    id: "travel",
    name: "Travel Booking",
    description: "Flights, hotels and trip planning flows",
    category: "Travel",
    accent: "#0EA5E9",
    icon: "plane",
    layers: buildTravel(),
  },
  {
    id: "food",
    name: "Food Delivery",
    description: "Restaurant browsing, cart and order tracking",
    category: "Food",
    accent: "#EF4444",
    icon: "utensils",
    layers: buildFood(),
  },
  {
    id: "music",
    name: "Music Streaming",
    description: "Player, library and personalized mixes",
    category: "Entertainment",
    accent: "#A855F7",
    icon: "music",
    layers: buildMusic(),
  },
  {
    id: "saas",
    name: "SaaS Dashboard",
    description: "B2B analytics dashboard with team management",
    category: "SaaS",
    accent: "#7C3AED",
    icon: "bar-chart",
    layers: buildSaaS(),
  },
  {
    id: "crypto",
    name: "Crypto Wallet",
    description: "Portfolio, token swaps, NFTs and staking",
    category: "Crypto",
    accent: "#F59E0B",
    icon: "bitcoin",
    layers: buildCrypto(),
  },
  {
    id: "education",
    name: "E-Learning",
    description: "Courses, lessons, progress and certificates",
    category: "Education",
    accent: "#3B82F6",
    icon: "book-open",
    layers: buildEducation(),
  },
  {
    id: "aiChat",
    name: "AI Chat Assistant",
    description: "Conversational AI with discoverable agents",
    category: "AI",
    accent: "#8B5CF6",
    icon: "bot",
    layers: buildAIChat(),
  },
  {
    id: "realEstate",
    name: "Real Estate",
    description: "Property listings, detail and saved homes",
    category: "Real Estate",
    accent: "#0EA5E9",
    icon: "building",
    layers: buildRealEstate(),
  },
  {
    id: "healthcare",
    name: "Healthcare",
    description: "Patient app with booking, records and profile",
    category: "Healthcare",
    accent: "#059669",
    icon: "stethoscope",
    layers: buildHealthcare(),
  },
  {
    id: "designSystem",
    name: "Design System",
    description: "Style guide, tokens & components sheet for the kit",
    category: "Design System",
    accent: "#7C3AED",
    icon: "palette",
    layers: buildDesignSystem(),
  },
];
