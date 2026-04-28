export interface SubCategory {
  name: string;
  slug: string;
}

export interface Category {
  name: string;
  slug: string;
  icon: string;
  subcategories: SubCategory[];
}

export const categories: Category[] = [
  {
    name: "Smartphones",
    slug: "smartphones",
    icon: "Smartphone",
    subcategories: [
      { name: "Samsung Phones", slug: "samsung" },
      { name: "iPhone", slug: "iphone" },
      { name: "Tecno Phones", slug: "tecno" },
      { name: "Infinix Phones", slug: "infinix" },
      { name: "Xiaomi Phones", slug: "xiaomi" },
      { name: "Redmi Phones", slug: "redmi" },
      { name: "Oppo Phones", slug: "oppo" },
      { name: "Vivo Phones", slug: "vivo" },
      { name: "Google Pixel", slug: "pixel" },
      { name: "Nothing Phones", slug: "nothing" },
      { name: "OnePlus Phones", slug: "oneplus" },
      { name: "Foldable Phones", slug: "foldable" },
      { name: "Budget Phones", slug: "budget" },
      { name: "5G Phones", slug: "5g" },
    ],
  },
  {
    name: "Laptops",
    slug: "laptops",
    icon: "Laptop",
    subcategories: [
      { name: "MacBooks", slug: "macbook" },
      { name: "HP Laptops", slug: "hp" },
      { name: "Dell Laptops", slug: "dell" },
      { name: "Lenovo Laptops", slug: "lenovo" },
      { name: "Asus Laptops", slug: "asus" },
      { name: "Acer Laptops", slug: "acer" },
      { name: "Gaming Laptops", slug: "gaming-laptops" },
      { name: "Business Laptops", slug: "business" },
      { name: "Student Laptops", slug: "student" },
      { name: "Laptop Accessories", slug: "laptop-accessories" },
    ],
  },
  {
    name: "Tablets",
    slug: "tablets",
    icon: "Tablet",
    subcategories: [
      { name: "iPads", slug: "ipad" },
      { name: "Samsung Galaxy Tabs", slug: "galaxy-tab" },
      { name: "Kids Tablets", slug: "kids" },
      { name: "Android Tablets", slug: "android" },
      { name: "Drawing Tablets", slug: "drawing" },
      { name: "Tablet Keyboards", slug: "keyboards" },
      { name: "Tablet Covers", slug: "covers" },
    ],
  },
  {
    name: "Accessories",
    slug: "accessories",
    icon: "Cable",
    subcategories: [
      { name: "Chargers", slug: "chargers" },
      { name: "Power Banks", slug: "power-banks" },
      { name: "Phone Covers", slug: "covers" },
      { name: "Screen Protectors", slug: "protectors" },
      { name: "USB Cables", slug: "cables" },
      { name: "Adapters", slug: "adapters" },
      { name: "Car Chargers", slug: "car-chargers" },
      { name: "Memory Cards", slug: "memory" },
      { name: "Phone Stands", slug: "stands" },
    ],
  },
  {
    name: "Audio",
    slug: "audio",
    icon: "Headphones",
    subcategories: [
      { name: "Earbuds", slug: "earbuds" },
      { name: "Headphones", slug: "headphones" },
      { name: "Bluetooth Speakers", slug: "speakers" },
      { name: "Soundbars", slug: "soundbars" },
      { name: "Microphones", slug: "microphones" },
      { name: "Home Theatre", slug: "home-theatre" },
    ],
  },
  {
    name: "Smartwatches",
    slug: "smartwatches",
    icon: "Watch",
    subcategories: [
      { name: "Apple Watch", slug: "apple-watch" },
      { name: "Samsung Galaxy Watch", slug: "galaxy-watch" },
      { name: "Smart Bands", slug: "bands" },
      { name: "Fitness Trackers", slug: "fitness" },
      { name: "Kids Smartwatches", slug: "kids" },
    ],
  },
  {
    name: "Gaming",
    slug: "gaming",
    icon: "Gamepad2",
    subcategories: [
      { name: "PlayStation Consoles", slug: "playstation" },
      { name: "Xbox Consoles", slug: "xbox" },
      { name: "Nintendo", slug: "nintendo" },
      { name: "Gaming Controllers", slug: "controllers" },
      { name: "Gaming Headsets", slug: "headsets" },
      { name: "PS5 Games", slug: "ps5-games" },
      { name: "Gaming Chairs", slug: "chairs" },
      { name: "VR Headsets", slug: "vr" },
    ],
  },
  {
    name: "Cameras",
    slug: "cameras",
    icon: "Camera",
    subcategories: [
      { name: "Action Cameras", slug: "action" },
      { name: "Drones", slug: "drones" },
      { name: "Ring Lights", slug: "ring-lights" },
      { name: "Tripods", slug: "tripods" },
      { name: "Gimbals", slug: "gimbals" },
      { name: "Webcams", slug: "webcams" },
      { name: "Studio Microphones", slug: "studio-mics" },
    ],
  },
  {
    name: "Storage",
    slug: "storage",
    icon: "HardDrive",
    subcategories: [
      { name: "Flash Drives", slug: "flash" },
      { name: "Hard Drives", slug: "hdd" },
      { name: "SSDs", slug: "ssd" },
      { name: "Memory Cards", slug: "memory-cards" },
      { name: "USB Hubs", slug: "hubs" },
    ],
  },
  {
    name: "Home Electronics",
    slug: "home-electronics",
    icon: "Tv",
    subcategories: [
      { name: "Smart TVs", slug: "tvs" },
      { name: "TV Boxes", slug: "tv-boxes" },
      { name: "Wi-Fi Routers", slug: "routers" },
      { name: "Projectors", slug: "projectors" },
      { name: "Smart Home Devices", slug: "smart-home" },
      { name: "Extension Cables", slug: "extensions" },
    ],
  },
];

export const brands = [
  "Samsung", "Apple", "Xiaomi", "Tecno", "Infinix", "Oppo", "Vivo",
  "HP", "Dell", "Lenovo", "Asus", "Acer", "JBL", "Anker", "Sony",
  "Oraimo", "Google", "OnePlus", "Nothing", "Realme", "Nokia",
];
