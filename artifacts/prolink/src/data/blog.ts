export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  readTime: string;
  cover: string;
  category: string;
}

const cover = (label: string, color: string) => {
  const enc = encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#0b1d8a"/></linearGradient></defs><rect width="1200" height="600" fill="url(#g)"/><text x="600" y="320" text-anchor="middle" font-family="'Plus Jakarta Sans', sans-serif" font-size="72" font-weight="800" fill="#fff">${label}</text></svg>`,
  );
  return `data:image/svg+xml;utf8,${enc}`;
};

export const blogPosts: BlogPost[] = [
  {
    slug: "best-phones-under-20k-kenya",
    title: "Best Phones Under KSh 20,000 in Kenya (2026 Edition)",
    excerpt: "From budget warriors to surprisingly capable mid-rangers, these are the smartphones offering serious value in Kenya right now.",
    content: `If you're shopping for a smartphone in Kenya on a budget of KSh 20,000 or less, you're spoilt for choice in 2026. Brands like Tecno, Infinix, Itel and Samsung have raised the bar — battery life, screen quality and even cameras have meaningfully improved at this price point.\n\nOur top picks include the Tecno Spark series for everyday users, the Infinix Hot lineup for gamers and content browsers, and Samsung's Galaxy A0x range for those who want the most polished software experience. Look out for AMOLED panels, 5000 mAh batteries and 8GB+ RAM (extended) — these are the specs that make daily use feel premium.\n\nDon't forget accessories: a 9H tempered glass and a quality 25W charger will protect your investment for years to come.`,
    author: "Prolink Team",
    date: "Apr 12, 2026",
    readTime: "6 min read",
    cover: cover("Budget Phones Guide", "#1d3fcf"),
    category: "Buying Guide",
  },
  {
    slug: "choose-right-laptop",
    title: "How to Choose the Right Laptop for School or Work",
    excerpt: "Processor, RAM, storage and screen — the essentials you need to know before spending your money.",
    content: `Buying a laptop in Kenya can be overwhelming. Should you go for an HP, Dell, Lenovo, MacBook or Asus? Here's a simple framework: define your primary use first.\n\nFor students and writers, an Intel Core i3 or i5 with 8GB RAM and 256GB SSD is more than enough. Avoid hard disk drives — SSDs are dramatically faster. For business users, target Core i5/i7, 16GB RAM and 512GB SSD with at least 8 hours of battery. Creators and engineers should look for dedicated graphics (NVIDIA RTX) and a high-res display.\n\nFinally, always buy from a trusted source — counterfeit chargers and graded units flood the Kenyan market. At Prolink we only stock genuine devices with full manufacturer warranty.`,
    author: "Prolink Team",
    date: "Mar 28, 2026",
    readTime: "8 min read",
    cover: cover("Laptop Buying", "#7a1dcf"),
    category: "Buying Guide",
  },
  {
    slug: "iphone-vs-samsung",
    title: "iPhone vs Samsung: Which Should You Buy in Kenya?",
    excerpt: "Software ecosystem, camera, battery, resale value — we compare what actually matters in 2026.",
    content: `The eternal debate. iPhone or Samsung? In Kenya, both have strong support, accessory ecosystems and service centers — so the choice often comes down to personal preference.\n\nChoose iPhone if you value: long-term software updates (5-7 years), the strongest resale value in Kenya, simplicity, and seamless integration with AirPods, Apple Watch and Mac. The downside: higher upfront cost and a closed ecosystem.\n\nChoose Samsung if you value: more flexibility, expandable storage on some models, a wider range of price points, brilliant AMOLED displays, S Pen support on Ultra models, and the latest Galaxy AI features.\n\nBoth get firmware updates. Both have great cameras. The real difference is the experience — try them in store before deciding.`,
    author: "Prolink Team",
    date: "Mar 18, 2026",
    readTime: "7 min read",
    cover: cover("iPhone vs Samsung", "#cf1d4f"),
    category: "Comparison",
  },
  {
    slug: "best-power-banks",
    title: "Best Power Banks for Daily Use",
    excerpt: "Capacity vs portability vs charging speed — how to pick the right power bank.",
    content: `A 20,000mAh power bank can fully recharge most phones 4-5 times. A 10,000mAh option will charge twice — but is much more pocketable.\n\nLook for at least 22.5W output (PD or PPS), USB-C input/output, and a brand you trust. Anker, Oraimo and Xiaomi consistently top our reviews. Avoid no-name banks: they often overstate capacity and lack proper safety features.`,
    author: "Prolink Team",
    date: "Feb 22, 2026",
    readTime: "5 min read",
    cover: cover("Power Bank Guide", "#1da1cf"),
    category: "Accessories",
  },
  {
    slug: "check-original-phone",
    title: "How to Check if a Phone is Original",
    excerpt: "5 quick ways to verify your phone is genuine — including the IMEI check.",
    content: `Counterfeit phones still circulate in Kenya. Protect yourself with these checks: 1) Dial *#06# to get the IMEI, then verify it on the manufacturer's website. 2) Inspect the box and seal. 3) Check the build quality and weight. 4) Verify the OS version and pre-installed apps. 5) Buy only from trusted retailers like Prolink that offer warranty.\n\nIf in doubt, request a receipt and warranty card. Genuine retailers will always provide these.`,
    author: "Prolink Team",
    date: "Feb 10, 2026",
    readTime: "4 min read",
    cover: cover("Verify Original", "#1dcf75"),
    category: "Tips",
  },
];

export const getPost = (slug: string) => blogPosts.find((p) => p.slug === slug);
