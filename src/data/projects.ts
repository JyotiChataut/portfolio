export type Project = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  url?: string;
  repo: string;
  image?: string;
  variant: "frame" | "compact";
  frameStyle?: "device" | "photo";
  gallery?: {
    src: string;
    label: string;
  }[];
  architecture?: string[][];
};

export const projects: Project[] = [
  {
    id: "nuvola",
    title: "Nuvola Commerce & Merchant Platform",
    description:
      "A multi-service e-commerce platform: a Next.js 14 storefront, an independent merchant CMS, and a Fastify 5 + PostgreSQL backend with role-based access control.",
    tags: [
      "Next.js 14",
      "Fastify 5",
      "TypeScript",
      "Drizzle ORM",
      "PostgreSQL",
      "Tailwind CSS",
    ],
    repo: "https://github.com/JyotiChataut/Nuvola-Market",
    image: "/images/nuvola-market.jpg",
    variant: "frame",
    gallery: [
      { src: "/images/nuvola-market.jpg", label: "Storefront Catalog" },
      {
        src: "/images/nuvola-merchant-dashboard.jpg",
        label: "Merchant Dashboard",
      },
      { src: "/images/nuvola-merchant-login.jpg", label: "Console Auth" },
    ],
    architecture: [
      ["Next.js 14 storefront", "Merchant CMS"],
      ["Fastify 5 API · role-based access"],
      ["PostgreSQL · Drizzle ORM"],
    ],
  },
  {
    id: "inventory",
    title: "Multi-Tenant Inventory & Ledger SaaS",
    description:
      "An enterprise multi-tenant inventory management system featuring transactional ledger tracking, warehouse stock controls, purchase orders, asynchronous job processing with BullMQ & Redis, and a modern Radix UI dashboard.",
    tags: [
      "Next.js 15",
      "Fastify",
      "PostgreSQL",
      "BullMQ",
      "Redis",
      "Radix UI",
      "TanStack Table",
    ],
    repo: "https://github.com/JyotiChataut/inventory-management-frontend",
    image: "/images/inventory-platform.jpg",
    variant: "frame",
    gallery: [
      {
        src: "/images/inventory-platform.jpg",
        label: "Inventory platform interface",
      },
    ],
  },
  {
    id: "chrochet",
    title: "Chrochet: Handcrafted Showcase & Store",
    description:
      "A boutique digital storefront and media gallery dedicated to handmade crochet creations, featuring interactive video reels, modal product inspections, dynamic category filters, and smooth motion choreography.",
    tags: [
      "Next.js 15",
      "React 19",
      "Framer Motion",
      "Tailwind CSS",
      "TypeScript",
    ],
    url: "https://chrochet.vercel.app/",
    repo: "https://github.com/JyotiChataut/chrochet",
    image: "/images/chrochet-preview.png",
    variant: "frame",
    frameStyle: "photo",
    gallery: [
      {
        src: "/images/crochet_1.jpg",
        label: "Autumn granny squares flatlay with cream yarn and hook",
      },
      {
        src: "/images/5.jpg",
        label: "Granny-square tote bag on a tan leather seat",
      },
      {
        src: "/images/6.jpg",
        label: "Gray crocheted handbag with a pink spiral charm",
      },
      {
        src: "/images/7.jpg",
        label: "Mint and pink granny-square bag with a red beaded strap",
      },
    ],
  },
  {
    id: "travel",
    title: "Smart Travel Management System",
    description:
      "A travel browsing interface designed for clear destination discovery, special deals, curated categories, and fluid responsive navigation across devices.",
    tags: ["Grid & Flexbox", "Reusable UI", "Responsive UX", "CSS3"],
    repo: "https://github.com/alpinemarketingstudio/Golden-Travel",
    variant: "compact",
  },
  {
    id: "recipe",
    title: "Recipe Management Web Application",
    description:
      "A structured recipe management web app engineered to display detailed ingredients, cooking instructions, prep timings, and high-res culinary images in a clean, kitchen-friendly format.",
    tags: ["HTML5", "CSS3", "Responsive Design", "Git"],
    repo: "https://github.com/JyotiChataut/reciepe",
    variant: "compact",
  },
];
