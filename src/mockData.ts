import type { ImageItem, User } from "./types";

export const MOCK_USERS: User[] = [
  { id: "u1", name: "Priya Sharma", email: "priya@example.com", avatar: "PS", token: "tok-u1" },
  { id: "u2", name: "Arjun Mehta", email: "arjun@example.com", avatar: "AM", token: "tok-u2" },
  { id: "u3", name: "Kavya Reddy", email: "kavya@example.com", avatar: "KR", token: "tok-u3" },
  { id: "u4", name: "Rohan Iyer", email: "rohan@example.com", avatar: "RI", token: "tok-u4" },
];

const PHOTOS = [
  { id: "1506905925346-21bda4d32df4", w: 800, h: 534 },
  { id: "1501854140801-50d01698950b", w: 800, h: 534 },
  { id: "1504701954957-2010ec3bcec1", w: 800, h: 600 },
  { id: "1518020382113-a7e8fc38eac9", w: 800, h: 534 },
  { id: "1475924156734-496f6cac6ec1", w: 800, h: 600 },
  { id: "1516912481800-0ca9b44e7aa1", w: 800, h: 534 },
  { id: "1518288774672-b77021972e52", w: 800, h: 600 },
  { id: "1530908295418-a12e326966ba", w: 800, h: 534 },
  { id: "1560707854-fd94a98e3fd3", w: 800, h: 600 },
  { id: "1508739773434-c26b3d09e071", w: 800, h: 534 },
];

const META = [
  { title: "Mountain Dawn", description: "First light over the Himalayas at 4,800 m." },
  { title: "Arctic Expanse", description: "Aerial view of Svalbard glacier in late summer." },
  { title: "Forest Cathedral", description: "Ancient redwoods, Northern California — some over 2,000 years old." },
  { title: "Snow Leopard Trail", description: "Fresh tracks at Hemis National Park, Ladakh." },
  { title: "Milky Way Arc", description: "Long-exposure from the Atacama Desert on a moonless night." },
  { title: "Autumn Reflections", description: "Mirror lake in Fiordland National Park, New Zealand." },
  { title: "Deep Blue", description: "Bioluminescent plankton off the Maldives coast." },
  { title: "Sahara Dunes", description: "Erg Chebbi at sunset, Morocco." },
  { title: "Urban Geometry", description: "Brutalist rooftop patterns in Tbilisi." },
  { title: "Cherry Blossom", description: "Maruyama Park, Kyoto — peak bloom, early April." },
];

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

export const SEED_IMAGES: ImageItem[] = PHOTOS.map((p, i) => ({
  id: `seed-${i + 1}`,
  url: `https://images.unsplash.com/photo-${p.id}?w=${p.w}&h=${p.h}&fit=crop&auto=format`,
  title: META[i].title,
  description: META[i].description,
  uploader: { id: MOCK_USERS[i % 4].id, name: MOCK_USERS[i % 4].name, avatar: MOCK_USERS[i % 4].avatar },
  uploadedAt: daysAgo(Math.floor(Math.random() * 25) + 1),
  size: Math.floor(Math.random() * 4_000_000) + 600_000,
  mimeType: "image/jpeg",
  source: i % 3 === 0 ? "mobile" : "web",
}));

// Images that the Socket.IO simulator will push as "mobile uploads"
export const MOBILE_PUSH_QUEUE: ImageItem[] = [
  {
    id: "mob-seed-1",
    url: "https://images.unsplash.com/photo-1471879832106-c7ab9e0cee23?w=800&h=534&fit=crop&auto=format",
    title: "Lavender Fields",
    description: "Valensole plateau in full bloom, Provence, France.",
    uploader: { id: "u2", name: "Arjun Mehta", avatar: "AM" },
    uploadedAt: new Date().toISOString(),
    size: 2_345_000,
    mimeType: "image/jpeg",
    source: "mobile",
  },
  {
    id: "mob-seed-2",
    url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800&h=600&fit=crop&auto=format",
    title: "Waterfall Mist",
    description: "Yosemite Falls in spring runoff, shrouded in morning mist.",
    uploader: { id: "u3", name: "Kavya Reddy", avatar: "KR" },
    uploadedAt: new Date().toISOString(),
    size: 3_100_000,
    mimeType: "image/jpeg",
    source: "mobile",
  },
  {
    id: "mob-seed-3",
    url: "https://images.unsplash.com/photo-1540206395-68808572332f?w=800&h=534&fit=crop&auto=format",
    title: "Stormy Coastline",
    description: "Wild Atlantic waves crashing on the Faroe Islands cliffs.",
    uploader: { id: "u4", name: "Rohan Iyer", avatar: "RI" },
    uploadedAt: new Date().toISOString(),
    size: 2_750_000,
    mimeType: "image/jpeg",
    source: "mobile",
  },
];
