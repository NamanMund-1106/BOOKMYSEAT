import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import Razorpay from 'razorpay';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let razorpayInstance = null;
function getRazorpay() {
  if (!razorpayInstance && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET
    });
  }
  return razorpayInstance;
}

// Set EJS as view engine
app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'views'));

// Serve static assets
app.use('/static', express.static(path.join(process.cwd(), 'static')));

// In-Memory Database for BookMySeat (BookMyShow Clone)
const db = {
  cities: [
    { id: 1, name: 'Mumbai', state: 'Maharashtra', is_popular: true },
    { id: 2, name: 'Delhi-NCR', state: 'Delhi', is_popular: true },
    { id: 3, name: 'Bengaluru', state: 'Karnataka', is_popular: true },
    { id: 4, name: 'Hyderabad', state: 'Telangana', is_popular: true },
    { id: 5, name: 'Pune', state: 'Maharashtra', is_popular: true },
    { id: 6, name: 'Chennai', state: 'Tamil Nadu', is_popular: true },
    { id: 7, name: 'Kolkata', state: 'West Bengal', is_popular: true },
    { id: 8, name: 'Ahmedabad', state: 'Gujarat', is_popular: true },
    { id: 9, name: 'Chandigarh', state: 'Punjab', is_popular: false },
    { id: 10, name: 'Kochi', state: 'Kerala', is_popular: false }
  ],

  theatres: [
    { id: 1, name: 'PVR ICON: Phoenix Palladium, Lower Parel', city_id: 1, address: 'High Street Phoenix, Senapati Bapat Marg, Lower Parel, Mumbai', facilities: ['M-Ticket', 'F&B', 'Recliner', 'IMAX', 'Wheelchair'] },
    { id: 2, name: 'INOX: Megaplex Inorbit Mall, Malad', city_id: 1, address: 'Link Road, Malad West, Mumbai', facilities: ['M-Ticket', 'F&B', 'Insignia', 'MX4D'] },
    { id: 3, name: 'Cinepolis: Viviana Mall, Thane', city_id: 1, address: 'Eastern Express Hwy, Thane West, Mumbai', facilities: ['M-Ticket', 'F&B', '4DX', 'Dolby Atmos'] },
    { id: 4, name: "PVR Director's Cut: Ambience Mall, Vasant Kunj", city_id: 2, address: 'Nelson Mandela Marg, Vasant Kunj, Delhi', facilities: ['M-Ticket', 'F&B Gourmet', 'Director Suite'] },
    { id: 5, name: 'INOX: Nehru Place', city_id: 2, address: 'Eros Corporate Tower, Nehru Place, New Delhi', facilities: ['M-Ticket', 'F&B', 'Recliner'] },
    { id: 6, name: 'PVR: Forum South Bangalore, Konanakunte', city_id: 3, address: 'Anjanapura Main Rd, Konanakunte, Bengaluru', facilities: ['M-Ticket', 'F&B', 'IMAX', '4DX'] },
    { id: 7, name: 'INOX: Garuda Mall, Magrath Road', city_id: 3, address: 'Magrath Rd, Ashok Nagar, Bengaluru', facilities: ['M-Ticket', 'F&B', 'Dolby Atmos'] },
    { id: 8, name: 'Prasads Multiplex: Necklace Road', city_id: 4, address: 'NTR Gardens, Khairatabad, Hyderabad', facilities: ['M-Ticket', 'F&B', 'Large Screen'] },
    { id: 9, name: 'PVR: Phoenix Marketcity, Viman Nagar', city_id: 5, address: 'Viman Nagar, Pune', facilities: ['M-Ticket', 'F&B', 'Playhouse'] },
    { id: 10, name: 'PVR: Express Avenue, Royapettah', city_id: 6, address: 'Club House Rd, Royapettah, Chennai', facilities: ['M-Ticket', 'F&B', 'IMAX'] }
  ],

  screens: [
    { id: 1, theatre_id: 1, name: 'Screen 1 (IMAX with Laser)' },
    { id: 2, theatre_id: 1, name: 'Screen 2 (Dolby Atmos)' },
    { id: 3, theatre_id: 2, name: 'Screen 1 (Insignia Lounge)' },
    { id: 4, theatre_id: 2, name: 'Screen 2 (MX4D)' },
    { id: 5, theatre_id: 3, name: 'Screen 1 (4DX 3D)' },
    { id: 6, theatre_id: 4, name: 'Director Suite 1' },
    { id: 7, theatre_id: 5, name: 'Screen 1' },
    { id: 8, theatre_id: 6, name: 'Screen 1 (IMAX)' },
    { id: 9, theatre_id: 7, name: 'Screen 2' },
    { id: 10, theatre_id: 8, name: 'Large Screen 1' },
    { id: 11, theatre_id: 9, name: 'Screen 1' },
    { id: 12, theatre_id: 10, name: 'Screen 1' }
  ],

  movies: [
    {
      id: 1,
      title: 'Spider-Man: Brand New Day',
      description: 'Peter Parker navigates a new era as Spider-Man, facing unexpected multiversal adversaries and fresh allies across the city skyline.',
      genres: [{ name: 'Action' }, { name: 'Adventure' }, { name: 'Sci-Fi' }],
      languages: [{ name: 'English' }, { name: 'Hindi' }, { name: 'Tamil' }, { name: 'Telugu' }],
      formats: ['2D', '3D', 'IMAX 3D', '4DX'],
      duration_minutes: 145,
      certification: 'UA 16+',
      average_rating: '8.9',
      votes_count: '255K+',
      rating_type: 'star',
      release_date: '2026-08-10',
      gradient: 'linear-gradient(145deg, #1e3a8a, #dc2626 60%, #3b82f6)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/tLeBDumanoc',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1635863138275-d9b33299680b?auto=format&fit=crop&w=800&q=80',
      cast: [
        { name: 'Tom Holland', role: 'Peter Parker / Spider-Man' },
        { name: 'Zendaya', role: 'MJ' }
      ],
      crew: [{ name: 'Jon Watts', role: 'Director' }],
      reviews: [{ user: 'MarvelFan99', rating: 9, comment: 'Incredible web-slinging action and emotional depth!', date: 'Today' }]
    },
    {
      id: 2,
      title: 'Awarapan 2',
      description: 'A haunted ex-hitman returns to the dark underbelly of the underworld to protect an innocent soul, sparking a bloody wave of retribution.',
      genres: [{ name: 'Action' }, { name: 'Crime' }, { name: 'Romantic' }],
      languages: [{ name: 'Hindi' }],
      formats: ['2D'],
      duration_minutes: 138,
      certification: 'A',
      average_rating: '306K+',
      votes_count: '306K+ Likes',
      rating_type: 'like',
      release_date: '2026-08-12',
      gradient: 'linear-gradient(145deg, #1c1917, #78350f 55%, #b45309)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/1ya87ENCRj0',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80',
      cast: [{ name: 'Emraan Hashmi', role: 'Shivam' }],
      crew: [{ name: 'Mohit Suri', role: 'Director' }],
      reviews: [{ user: 'MusicLover', rating: 10, comment: 'Soulful music and intense romantic action scenes.', date: 'Yesterday' }]
    },
    {
      id: 3,
      title: 'Batwara 1947',
      description: 'An epic historical saga set against the backdrop of partition, chronicling brave families fighting for honor, friendship, and homeland.',
      genres: [{ name: 'Action' }, { name: 'Drama' }, { name: 'Period' }],
      languages: [{ name: 'Hindi' }, { name: 'Punjabi' }],
      formats: ['2D', 'IMAX 2D'],
      duration_minutes: 156,
      certification: 'UA',
      average_rating: '134K+',
      votes_count: '134K+ Likes',
      rating_type: 'like',
      release_date: '2026-08-15',
      gradient: 'linear-gradient(145deg, #2e1065, #581c87 50%, #ea580c)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/oRsAMzfvVGk',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=800&q=80',
      cast: [{ name: 'Sunny Deol', role: 'Tara Singh' }],
      crew: [{ name: 'Anil Sharma', role: 'Director' }],
      reviews: [{ user: 'PatriotInd', rating: 9, comment: 'High voltage dialogue delivery and emotional punch!', date: '2 days ago' }]
    },
    {
      id: 4,
      title: 'Ohh My Dog',
      description: 'An adventurous heart-warming tale of a young boy and a blind puppy who train together for a prestigious international agility competition.',
      genres: [{ name: 'Adventure' }, { name: 'Drama' }, { name: 'Family' }],
      languages: [{ name: 'Tamil' }, { name: 'Hindi' }, { name: 'Telugu' }],
      formats: ['2D'],
      duration_minutes: 122,
      certification: 'U',
      average_rating: '9.7',
      votes_count: '2.9K+',
      rating_type: 'star',
      release_date: '2026-07-28',
      gradient: 'linear-gradient(145deg, #0284c7, #38bdf8 50%, #facc15)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/Hkv1-F5-EaI',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=800&q=80',
      cast: [{ name: 'Arnav Vijay', role: 'Arjun' }],
      crew: [{ name: 'Sarov Shanmugam', role: 'Director' }],
      reviews: [{ user: 'PetParent', rating: 10, comment: 'Pure joyful movie for the whole family!', date: '3 days ago' }]
    },
    {
      id: 5,
      title: 'DC: The Bloody Valentine',
      description: 'A gritty noir vigilante thriller following a secret operative who uncovers a deadly conspiracy targeting Valentine\'s Night in Gotham.',
      genres: [{ name: 'Action' }, { name: 'Crime' }, { name: 'Romantic' }],
      languages: [{ name: 'Hindi' }, { name: 'English' }],
      formats: ['2D', 'IMAX'],
      duration_minutes: 140,
      certification: 'A',
      average_rating: '8.8',
      votes_count: '1.2K+',
      rating_type: 'star',
      release_date: '2026-08-01',
      gradient: 'linear-gradient(145deg, #450a0a, #991b1b 50%, #000)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/HEJeXMb3SEU',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80',
      cast: [{ name: 'Robert Pattinson', role: 'Detective' }],
      crew: [{ name: 'Matt Reeves', role: 'Director' }],
      reviews: [{ user: 'DarkKnight', rating: 9, comment: 'Dark, tense, and beautifully shot.', date: 'Yesterday' }]
    },
    {
      id: 6,
      title: 'The Odyssey',
      description: 'The monumental mythical voyage of King Odysseus returning home from the Trojan War, battling sea monsters, sirens, and divine wrath.',
      genres: [{ name: 'Action' }, { name: 'Adventure' }, { name: 'Drama' }, { name: 'Fantasy' }],
      languages: [{ name: 'English' }, { name: 'Hindi' }, { name: 'Telugu' }],
      formats: ['2D', '3D', 'IMAX 3D'],
      duration_minutes: 172,
      certification: 'UA',
      average_rating: '9.2',
      votes_count: '189K+',
      rating_type: 'star',
      release_date: '2026-07-15',
      gradient: 'linear-gradient(145deg, #0c4a6e, #1e3a8a 50%, #f97316)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/f_bKjZeJBBI',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
      cast: [{ name: 'Ralph Fiennes', role: 'Odysseus' }, { name: 'Juliette Binoche', role: 'Penelope' }],
      crew: [{ name: 'Uberto Pasolini', role: 'Director' }],
      reviews: [{ user: 'HistoryBuff', rating: 10, comment: 'Breathtaking cinematography and mythological grandiosity!', date: 'Today' }]
    },
    {
      id: 7,
      title: 'Mamachya Govyala Jauya',
      description: 'A hilarious Marathi comedy road trip of three eccentric cousins who head to Goa for a bachelor party, only to end up in a series of bizarre misunderstandings.',
      genres: [{ name: 'Comedy' }],
      languages: [{ name: 'Marathi' }],
      formats: ['2D'],
      duration_minutes: 130,
      certification: 'U',
      average_rating: '8.6',
      votes_count: '1.6K+',
      rating_type: 'star',
      release_date: '2026-08-05',
      gradient: 'linear-gradient(145deg, #0284c7, #06b6d4 50%, #ec4899)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/3zH33VmsI1E',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1512100356356-de1b84283e18?auto=format&fit=crop&w=800&q=80',
      cast: [{ name: 'Siddharth Jadhav', role: 'Rocky' }],
      crew: [{ name: 'Kedar Shinde', role: 'Director' }],
      reviews: [{ user: 'GoaExplorer', rating: 9, comment: 'Laugh out loud comedy from start to finish!', date: '4 days ago' }]
    },
    {
      id: 8,
      title: 'Dhamaal 4',
      description: 'The crazy squad returns for another wild treasure hunt across jungle safari trails, packed with slapstick comedy, flying cars, and chaos!',
      genres: [{ name: 'Adventure' }, { name: 'Comedy' }],
      languages: [{ name: 'Hindi' }],
      formats: ['2D', '3D'],
      duration_minutes: 142,
      certification: 'U',
      average_rating: '7.6',
      votes_count: '66.7K+',
      rating_type: 'star',
      release_date: '2026-08-08',
      gradient: 'linear-gradient(145deg, #15803d, #eab308 50%, #f97316)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/vKQi3bBA1y8',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80',
      cast: [{ name: 'Ajay Devgn', role: 'Guddu' }, { name: 'Riteish Deshmukh', role: 'Roy' }, { name: 'Arshad Warsi', role: 'Aditya' }],
      crew: [{ name: 'Indra Kumar', role: 'Director' }],
      reviews: [{ user: 'FunTime', rating: 8, comment: 'Full-on family entertainer with nostalgic Dhamaal vibes.', date: '3 days ago' }]
    },
    {
      id: 9,
      title: 'Bhootam Bhayyam',
      description: 'A haunted mansion becomes the battleground when a group of fake ghostbusters accidentally summon a ancient spirit with a hilarious sense of humor.',
      genres: [{ name: 'Comedy' }, { name: 'Horror' }, { name: 'Thriller' }],
      languages: [{ name: 'Telugu' }, { name: 'Hindi' }],
      formats: ['2D'],
      duration_minutes: 135,
      certification: 'UA',
      average_rating: '8.0',
      votes_count: '4.2K+',
      rating_type: 'star',
      release_date: '2026-08-02',
      gradient: 'linear-gradient(145deg, #1e1b4b, #3b0764 50%, #10b981)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/XqZsoesa55w',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1509281373149-e957c6296406?auto=format&fit=crop&w=800&q=80',
      cast: [{ name: 'Sree Vishnu', role: 'Chintu' }],
      crew: [{ name: 'Praneeth Bramandapally', role: 'Director' }],
      reviews: [{ user: 'HorrorFanatic', rating: 8, comment: 'Great mix of scares and side-splitting comedy!', date: '2 days ago' }]
    },
    {
      id: 10,
      title: 'Thudakkam',
      description: 'A edge-of-the-seat Malayalam investigative crime thriller where a retired detective is pulled back into action after a high-profile mysterious disappearance.',
      genres: [{ name: 'Adventure' }, { name: 'Thriller' }],
      languages: [{ name: 'Malayalam' }, { name: 'Hindi' }],
      formats: ['2D'],
      duration_minutes: 128,
      certification: 'UA',
      average_rating: '8.5',
      votes_count: '14.4K+',
      rating_type: 'star',
      release_date: '2026-08-01',
      gradient: 'linear-gradient(145deg, #1f2937, #374151 50%, #6b7280)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/8Qn_spdM5Zg',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=80',
      cast: [{ name: 'Suresh Gopi', role: 'Alexander' }],
      crew: [{ name: 'Jibin Joseph', role: 'Director' }],
      reviews: [{ user: 'CinephileMalayalam', rating: 9, comment: 'Gripping screenplay with unexpected twists!', date: 'Yesterday' }]
    },
    {
      id: 11,
      title: 'War 2',
      description: 'Major Kabir Dhaliwal faces his most lethal operative yet in a high-octane global espionage showdown across continents with jaw-dropping stunts.',
      genres: [{ name: 'Action' }, { name: 'Thriller' }],
      languages: [{ name: 'Hindi' }, { name: 'Telugu' }, { name: 'Tamil' }],
      formats: ['2D', '3D', 'IMAX 3D', '4DX'],
      duration_minutes: 158,
      certification: 'UA 16+',
      average_rating: '280K+',
      votes_count: '280K+ Likes',
      rating_type: 'like',
      release_date: '2026-08-14',
      gradient: 'linear-gradient(145deg, #1f0b2e, #531868 55%, #f43f5e)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/r51CYV33M34',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=800&q=80',
      cast: [{ name: 'Hrithik Roshan', role: 'Kabir' }, { name: 'NTR Jr.', role: 'Agent' }],
      crew: [{ name: 'Ayan Mukerji', role: 'Director' }],
      reviews: [{ user: 'ActionFan', rating: 10, comment: 'Puro adrenaline rush! Explosive action scenes.', date: 'Today' }]
    },
    {
      id: 12,
      title: 'Avatar: Fire and Ash',
      description: 'Jake Sully and Neytiri encounter the aggressive Ash People clan of Pandora, confronting dark secrets and new ecological threats.',
      genres: [{ name: 'Sci-Fi' }, { name: 'Action' }, { name: 'Adventure' }],
      languages: [{ name: 'English' }, { name: 'Hindi' }, { name: 'Telugu' }, { name: 'Tamil' }],
      formats: ['2D', '3D', 'IMAX 3D', '4DX'],
      duration_minutes: 185,
      certification: 'UA',
      average_rating: '9.4',
      votes_count: '320K+',
      rating_type: 'star',
      release_date: '2026-08-18',
      gradient: 'linear-gradient(145deg, #09121d, #1c3d5a 50%, #d97706)',
      poster: null,
      trailer_url: 'https://www.youtube.com/embed/d9MyW72ELq0',
      trailer_thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80',
      cast: [{ name: 'Sam Worthington', role: 'Jake Sully' }, { name: 'Zoe Saldana', role: 'Neytiri' }],
      crew: [{ name: 'James Cameron', role: 'Director' }],
      reviews: [{ user: 'AvatarFan', rating: 10, comment: 'Visually stunning masterpiece once again!', date: 'Today' }]
    }
  ],

  events: [
    {
      id: 101,
      title: 'A.R. Rahman Live - Concert of Hope',
      type: 'Music Show',
      category: 'Events',
      date: 'Sat, 22 Aug',
      location: 'DY Patil Stadium, Mumbai',
      price: 1499,
      rating: '9.4',
      gradient: 'linear-gradient(135deg, #111827, #312e81, #e11d48)',
      tag: 'FILLING FAST'
    },
    {
      id: 102,
      title: 'Anubhav Singh Bassi - Bas Kar Bassi',
      type: 'Standup Comedy',
      category: 'Events',
      date: 'Sun, 23 Aug',
      location: 'Siri Fort Auditorium, New Delhi',
      price: 799,
      rating: '9.1',
      gradient: 'linear-gradient(135deg, #0f172a, #1e293b, #f59e0b)',
      tag: 'POPULAR'
    },
    {
      id: 103,
      title: 'Mughal-E-Azam: The Grand Musical Play',
      type: 'Theatre & Plays',
      category: 'Plays',
      date: 'Fri, 28 Aug',
      location: 'NCPA: Tata Theatre, Mumbai',
      price: 1250,
      rating: '9.6',
      gradient: 'linear-gradient(135deg, #31121d, #701a35, #fb7185)',
      tag: 'CRITICS CHOICE'
    },
    {
      id: 104,
      title: 'Zakir Khan Live - Tathastu Tour',
      type: 'Standup Comedy',
      category: 'Events',
      date: 'Sat, 05 Sep',
      location: 'Phoenix Marketcity Arena, Bengaluru',
      price: 999,
      rating: '9.3',
      gradient: 'linear-gradient(135deg, #18181b, #27272a, #10b981)',
      tag: 'SELLING FAST'
    }
  ],

  streamMovies: [
    {
      id: 201,
      title: 'Godzilla x Kong: The New Empire',
      type: 'Movie Rent / Buy',
      price: 249,
      rating: '8.4',
      languages: 'English, Hindi',
      gradient: 'linear-gradient(135deg, #022c22, #065f46, #34d399)',
      badge: 'PREMIERE'
    },
    {
      id: 202,
      title: 'Furiosa: A Mad Max Saga',
      type: 'Exclusive Stream',
      price: 349,
      rating: '8.6',
      languages: 'English, Hindi, Tamil',
      gradient: 'linear-gradient(135deg, #451a03, #9a3412, #fb923c)',
      badge: 'EXCLUSIVE'
    },
    {
      id: 203,
      title: 'Kingdom of the Planet of the Apes',
      type: 'Movie Rent',
      price: 199,
      rating: '8.2',
      languages: 'English, Hindi',
      gradient: 'linear-gradient(135deg, #1e1b4b, #3730a3, #818cf8)',
      badge: 'NEW RELEASE'
    }
  ],

  foodItems: [
    { id: 1, name: 'Cheese Popcorn (Large)', price: 320, category: 'Popcorn', desc: 'Crispy salted popcorn tossed in sharp cheddar cheese' },
    { id: 2, name: 'Popcorn + Pepsi Combo', price: 460, category: 'Combos', desc: '1 Large Salted Popcorn + 2 Cold Pepsi (500ml)' },
    { id: 3, name: 'Loaded Cheese Nachos', price: 290, category: 'Snacks', desc: 'Tortilla chips with warm jalapeño cheese sauce & salsa' },
    { id: 4, name: 'Classic Chicken Nuggets (6 pcs)', price: 240, category: 'Snacks', desc: 'Golden crispy chicken nuggets with chili dip' },
    { id: 5, name: 'Iced Peach Tea / Cold Coffee', price: 180, category: 'Beverages', desc: 'Refreshing 400ml beverage' }
  ],

  coupons: [
    { code: 'BMS50', discount: 50, min_amount: 300, desc: '₹50 Flat Off on tickets' },
    { code: 'BMSPLUS', discount_percent: 20, max_discount: 150, min_amount: 400, desc: '20% Off up to ₹150 for Plus Members' },
    { code: 'ICICI100', discount: 100, min_amount: 500, desc: '₹100 Flat Off on ICICI Bank Cards' }
  ],

  shows: [],
  seats: new Map(), // showId -> array of seat objects
  seatHolds: new Map(), // `${showId}_${seatId}` -> { user_id, expires_at }
  bookings: [
    {
      id: 101,
      show: {
        id: 1,
        movie: { title: 'Spider-Man: Brand New Day' },
        screen: { name: 'Screen 1 (IMAX with Laser)', theatre: { name: 'PVR ICON: Phoenix Palladium, Lower Parel' } },
        date: 'Today, 11 Aug',
        start_time: '08:30 PM',
        formatted_date: 'Today, 11 Aug',
        formatted_time: '08:30 PM',
        base_price: 320
      },
      seats: [
        { id: '1_D7', row_label: 'D', number: 7, category: 'Platinum' },
        { id: '1_D8', row_label: 'D', number: 8, category: 'Platinum' }
      ],
      food_items: [{ name: 'Cheese Popcorn (Large)', qty: 1, price: 320 }],
      total_amount: 1280,
      status: 'confirmed',
      created_at: new Date(Date.now() - 3600000 * 4).toISOString()
    }
  ]
};

// Generate Shows & Initial Seat Map Layout for 5 dates
let showCounter = 1;
const showDates = [
  { label: 'Today, 11 Aug', dateStr: '11 Aug' },
  { label: 'Tomorrow, 12 Aug', dateStr: '12 Aug' },
  { label: 'Wed, 13 Aug', dateStr: '13 Aug' },
  { label: 'Thu, 14 Aug', dateStr: '14 Aug' },
  { label: 'Fri, 15 Aug', dateStr: '15 Aug' }
];

const timeSlots = [
  '09:45 AM', '10:30 AM', '01:15 PM', '02:30 PM', '05:15 PM', '07:00 PM', '08:30 PM', '10:45 PM'
];

db.movies.forEach(movie => {
  db.theatres.forEach(theatre => {
    const screens = db.screens.filter(s => s.theatre_id === theatre.id);
    screens.forEach((screen, screenIdx) => {
      showDates.forEach((dateObj, dIdx) => {
        // Pick 2-3 showtimes per screen per date
        const slotsForShow = dIdx % 2 === 0 ? [timeSlots[1], timeSlots[4], timeSlots[6]] : [timeSlots[0], timeSlots[3], timeSlots[7]];
        
        slotsForShow.forEach(timeStr => {
          const showId = showCounter++;
          const basePrice = theatre.city_id <= 2 ? 320 : 260;
          const show = {
            id: showId,
            movie_id: movie.id,
            movie: movie,
            screen_id: screen.id,
            screen: {
              id: screen.id,
              name: screen.name,
              theatre: theatre
            },
            start_time: timeStr,
            date: dateObj.label,
            formatted_time: timeStr,
            formatted_date: dateObj.label,
            base_price: basePrice
          };
          db.shows.push(show);

          // Generate Seat Layout for this show
          const seatLayout = [
            { row: 'A', count: 8, category: 'Recliner' },
            { row: 'B', count: 12, category: 'Platinum' },
            { row: 'C', count: 12, category: 'Platinum' },
            { row: 'D', count: 12, category: 'Platinum' },
            { row: 'E', count: 12, category: 'Platinum' },
            { row: 'F', count: 12, category: 'Gold' },
            { row: 'G', count: 12, category: 'Gold' },
            { row: 'H', count: 12, category: 'Silver' },
          ];

          const showSeats = [];
          seatLayout.forEach(({ row, count, category }) => {
            for (let n = 1; n <= count; n++) {
              const seatId = `${showId}_${row}${n}`;
              const pseudoRandom = ((showId * 31 + row.charCodeAt(0) * 13 + n * 7) % 100);
              const isSold = pseudoRandom < 22; // ~22% pre-occupied
              showSeats.push({
                id: seatId,
                label: `${row}${n}`,
                row_label: row,
                number: n,
                category: category,
                status: isSold ? 'sold' : 'available'
              });
            }
          });
          db.seats.set(showId, showSeats);
        });
      });
    });
  });
});

// Periodic Seat Hold Expiry Cleaner
setInterval(() => {
  const now = Date.now();
  for (const [key, hold] of db.seatHolds.entries()) {
    if (hold.expires_at < now) {
      db.seatHolds.delete(key);
      const [showIdStr] = key.split('_');
      const showId = parseInt(showIdStr, 10);
      const seats = db.seats.get(showId);
      if (seats) {
        const seat = seats.find(s => s.id === key);
        if (seat && seat.status === 'held') {
          seat.status = 'available';
        }
      }
    }
  }
}, 10000);

// --- ROUTES ---

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Home Page
app.get('/', (req, res) => {
  res.render('index', {
    movies: db.movies,
    events: db.events,
    streamMovies: db.streamMovies,
    cities: db.cities,
    theatres: db.theatres
  });
});

// Cities API
app.get('/api/cities/', (req, res) => {
  res.json({ cities: db.cities });
});

// Search API (Live search for movies, events, cinemas)
app.get('/api/search/', (req, res) => {
  const q = (req.query.q || '').toLowerCase().trim();
  if (!q) {
    return res.json({ movies: [], events: [], theatres: [], results: [] });
  }

  const matchedMovies = db.movies.filter(m =>
    m.title.toLowerCase().includes(q) ||
    m.genres.some(g => (g.name || g).toLowerCase().includes(q)) ||
    m.languages.some(l => (l.name || l).toLowerCase().includes(q))
  );

  const matchedEvents = db.events.filter(e =>
    e.title.toLowerCase().includes(q) || e.type.toLowerCase().includes(q)
  );

  const matchedTheatres = db.theatres.filter(t =>
    t.name.toLowerCase().includes(q) || t.address.toLowerCase().includes(q)
  );

  const results = [
    ...matchedMovies.map(m => ({
      id: m.id,
      title: m.title,
      subtitle: `${m.languages ? m.languages.map(l => l.name || l).join(', ') : ''} · ${m.genres ? m.genres.map(g => g.name || g).join(', ') : ''}`,
      type: 'movie'
    })),
    ...matchedEvents.map(e => ({
      id: e.id,
      title: e.title,
      subtitle: `${e.type} · ${e.date}`,
      type: 'event'
    }))
  ];

  res.json({
    movies: matchedMovies,
    events: matchedEvents,
    theatres: matchedTheatres,
    results: results
  });
});

// Movie Details API
app.get(['/api/movie/:movieId/', '/api/movie/:movieId/details/'], (req, res) => {
  const movieId = parseInt(req.params.movieId, 10);
  const movie = db.movies.find(m => m.id === movieId);
  if (!movie) {
    return res.status(404).json({ error: 'Movie not found' });
  }

  const genreStr = movie.genres ? movie.genres.map(g => typeof g === 'object' ? g.name : g).join(', ') : '';
  const langStr = movie.languages ? movie.languages.map(l => typeof l === 'object' ? l.name : l).join(', ') : '';

  res.json({
    movie: {
      ...movie,
      rating: movie.average_rating || '8.5',
      certificate: movie.certification || 'UA 16+',
      duration: movie.duration_minutes || 140,
      genre: genreStr,
      language: langStr,
      cast: movie.cast || [],
      reviews: (movie.reviews || []).map(r => ({
        author: r.user || r.author || 'User',
        rating: r.rating,
        comment: r.comment,
        date: r.date
      }))
    }
  });
});

// Movie Shows API (with date and filter support)
app.get('/api/movie/:movieId/shows/', (req, res) => {
  const movieId = parseInt(req.params.movieId, 10);
  const cityId = req.query.city_id ? parseInt(req.query.city_id, 10) : 1;
  const selectedDate = req.query.date || null;
  const formatFilter = req.query.format || 'All';

  let shows = db.shows.filter(s =>
    s.movie_id === movieId &&
    s.screen.theatre.city_id === cityId
  );

  if (selectedDate) {
    shows = shows.filter(s => s.date.toLowerCase().includes(selectedDate.toLowerCase().split(',')[0]));
  }

  if (formatFilter !== 'All') {
    shows = shows.filter(s => s.screen.name.includes(formatFilter));
  }

  // Flat shows array for frontend
  const showsFlat = shows.map(s => {
    const seats = db.seats.get(s.id) || [];
    const soldCount = seats.filter(st => st.status === 'sold' || st.status === 'held').length;
    const occupancyRatio = seats.length ? (soldCount / seats.length) : 0;
    
    let status = 'available';
    if (occupancyRatio > 0.7) status = 'almost_full';
    else if (occupancyRatio > 0.4) status = 'filling_fast';

    return {
      show_id: s.id,
      theatre: s.screen.theatre.name,
      screen: s.screen.name,
      start_time: s.start_time,
      date: s.date,
      base_price: s.base_price,
      status: status
    };
  });

  // Group by Theatre
  const theatreMap = new Map();
  shows.forEach(s => {
    const tId = s.screen.theatre.id;
    if (!theatreMap.has(tId)) {
      theatreMap.set(tId, {
        theatre_id: tId,
        name: s.screen.theatre.name,
        address: s.screen.theatre.address,
        facilities: s.screen.theatre.facilities,
        shows: []
      });
    }

    const seats = db.seats.get(s.id) || [];
    const soldCount = seats.filter(st => st.status === 'sold' || st.status === 'held').length;
    const occupancyRatio = seats.length ? (soldCount / seats.length) : 0;
    
    let status = 'available';
    if (occupancyRatio > 0.7) status = 'almost_full';
    else if (occupancyRatio > 0.4) status = 'filling_fast';

    theatreMap.get(tId).shows.push({
      show_id: s.id,
      screen: s.screen.name,
      start_time: s.start_time,
      date: s.date,
      base_price: s.base_price,
      status: status
    });
  });

  const datesAvailable = showDates.map(d => d.label);

  res.json({
    movie_id: movieId,
    city_id: cityId,
    dates: datesAvailable,
    shows: showsFlat,
    theatres: Array.from(theatreMap.values())
  });
});

// Food & Beverages API
app.get('/api/food-items/', (req, res) => {
  res.json({ items: db.foodItems });
});

// Verify Coupon API
app.post('/api/verify-coupon/', (req, res) => {
  const { code, amount } = req.body;
  const coupon = db.coupons.find(c => c.code.toUpperCase() === (code || '').toUpperCase().trim());

  if (!coupon) {
    return res.status(404).json({ error: 'Invalid promo code' });
  }

  if (amount < coupon.min_amount) {
    return res.status(400).json({ error: `Minimum order amount of ₹${coupon.min_amount} required` });
  }

  let discount = coupon.discount || 0;
  if (coupon.discount_percent) {
    discount = Math.min(Math.round((amount * coupon.discount_percent) / 100), coupon.max_discount);
  }

  res.json({ ok: true, code: coupon.code, discount: discount, desc: coupon.desc });
});

// Seat Map View
app.get('/booking/seats/:showId/', (req, res) => {
  const showId = parseInt(req.params.showId, 10);
  const show = db.shows.find(s => s.id === showId);
  if (!show) {
    return res.status(404).send('Show not found');
  }

  const seats = db.seats.get(showId) || [];
  const now = Date.now();

  const seatData = seats.map(seat => {
    let status = seat.status;
    const holdKey = seat.id;
    const hold = db.seatHolds.get(holdKey);
    if (hold && hold.expires_at > now && status !== 'sold') {
      status = 'held';
    }
    return {
      id: seat.id,
      label: seat.label,
      row_label: seat.row_label,
      number: seat.number,
      category: seat.category,
      status: status
    };
  });

  res.render('seat_map', {
    show: show,
    seats: seatData,
    foodItems: db.foodItems,
    razorpay_key_id: process.env.RAZORPAY_KEY_ID || ''
  });
});

// Hold Seat Endpoint
app.post('/booking/hold-seat/', (req, res) => {
  const showId = parseInt(req.body.show_id, 10);
  const seatId = req.body.seat_id;

  if (!showId || !seatId) {
    return res.status(400).json({ error: 'Missing show_id or seat_id' });
  }

  const seats = db.seats.get(showId);
  if (!seats) {
    return res.status(404).json({ error: 'Show not found' });
  }

  const seat = seats.find(s => s.id === seatId);
  if (!seat) {
    return res.status(404).json({ error: 'Seat not found' });
  }

  if (seat.status === 'sold') {
    return res.status(409).json({ error: 'Seat already booked by another user' });
  }

  const now = Date.now();
  const holdKey = seatId;
  const expiresAt = now + 5 * 60 * 1000; // 5 minutes hold

  db.seatHolds.set(holdKey, {
    user_id: 1,
    expires_at: expiresAt
  });
  seat.status = 'held';

  res.json({ ok: true, expires_at: new Date(expiresAt).toISOString() });
});

// Release Seat Endpoint
app.post('/booking/release-seat/', (req, res) => {
  const showId = parseInt(req.body.show_id, 10);
  const seatId = req.body.seat_id;

  if (seatId) {
    db.seatHolds.delete(seatId);
    const seats = db.seats.get(showId);
    if (seats) {
      const seat = seats.find(s => s.id === seatId);
      if (seat && seat.status === 'held') {
        seat.status = 'available';
      }
    }
  }

  res.json({ ok: true });
});

// Create Order Endpoint (Supports Tickets + F&B + Coupon Code + Razorpay SDK Integration)
app.post('/booking/create-order/', async (req, res) => {
  const { show_id, seat_ids, food_items, coupon_code } = req.body;
  const showId = parseInt(show_id, 10);

  if (!showId || !seat_ids || !seat_ids.length) {
    return res.status(400).json({ error: 'Missing show_id or seat_ids' });
  }

  const show = db.shows.find(s => s.id === showId);
  if (!show) {
    return res.status(404).json({ error: 'Show not found' });
  }

  const seats = db.seats.get(showId) || [];
  const selectedSeats = seats.filter(s => seat_ids.includes(s.id));

  if (selectedSeats.length !== seat_ids.length) {
    return res.status(400).json({ error: 'Some seats are no longer available' });
  }

  // Ticket Pricing
  let ticketSubtotal = 0;
  selectedSeats.forEach(s => {
    const multiplier = s.category === 'Recliner' ? 2.0 : (s.category === 'Platinum' ? 1.5 : (s.category === 'Gold' ? 1.2 : 1.0));
    ticketSubtotal += Math.round(show.base_price * multiplier);
  });

  // Food & Beverage Subtotal
  let foodSubtotal = 0;
  const parsedFood = [];
  if (Array.isArray(food_items)) {
    food_items.forEach(fi => {
      const item = db.foodItems.find(f => f.id === fi.id);
      if (item && fi.qty > 0) {
        foodSubtotal += item.price * fi.qty;
        parsedFood.push({ id: item.id, name: item.name, qty: fi.qty, price: item.price });
      }
    });
  }

  const convenienceFee = 30; // ₹30 flat fee
  let grandTotal = ticketSubtotal + foodSubtotal + convenienceFee;

  // Coupon discount
  let discountAmount = 0;
  if (coupon_code) {
    const coupon = db.coupons.find(c => c.code.toUpperCase() === coupon_code.toUpperCase().trim());
    if (coupon && grandTotal >= coupon.min_amount) {
      if (coupon.discount) discountAmount = coupon.discount;
      else if (coupon.discount_percent) {
        discountAmount = Math.min(Math.round((grandTotal * coupon.discount_percent) / 100), coupon.max_discount);
      }
    }
  }

  grandTotal = Math.max(0, grandTotal - discountAmount);

  const bookingId = Math.floor(100000 + Math.random() * 900000);
  let orderId = `order_${bookingId}_${Date.now()}`;

  const rzp = getRazorpay();
  if (rzp) {
    try {
      const rzpOrder = await rzp.orders.create({
        amount: Math.round(grandTotal * 100), // paise
        currency: 'INR',
        receipt: `bms_rcpt_${bookingId}`,
        notes: {
          booking_id: String(bookingId),
          movie: show.movie.title,
          seats: selectedSeats.map(s => s.label).join(', ')
        }
      });
      if (rzpOrder && rzpOrder.id) {
        orderId = rzpOrder.id;
      }
    } catch (rzpErr) {
      console.error('Razorpay SDK Order Error:', rzpErr);
    }
  }

  const booking = {
    id: bookingId,
    show: show,
    seats: selectedSeats,
    food_items: parsedFood,
    subtotal: ticketSubtotal,
    food_subtotal: foodSubtotal,
    convenience_fee: convenienceFee,
    discount_amount: discountAmount,
    total_amount: grandTotal,
    status: 'pending',
    razorpay_order_id: orderId,
    created_at: new Date().toISOString()
  };

  db.bookings.unshift(booking);

  res.json({
    order_id: orderId,
    amount: Math.round(grandTotal * 100), // paise
    currency: 'INR',
    booking_id: bookingId,
    total_amount: grandTotal,
    razorpay_key_id: process.env.RAZORPAY_KEY_ID || ''
  });
});

// Verify Payment Endpoint (with HMAC SHA256 Signature Validation)
app.post('/booking/verify-payment/', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const booking = db.bookings.find(b => b.razorpay_order_id === razorpay_order_id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  if (booking.status === 'confirmed') {
    return res.json({ verified: true, booking_id: booking.id, already_confirmed: true });
  }

  // Verify HMAC SHA256 Signature if secret is present
  if (process.env.RAZORPAY_KEY_SECRET && razorpay_signature) {
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ verified: false, error: 'Invalid payment signature' });
    }
  }

  booking.status = 'confirmed';
  booking.razorpay_payment_id = razorpay_payment_id || `pay_${Date.now()}`;

  // Mark seats as permanently sold
  const showSeats = db.seats.get(booking.show.id);
  if (showSeats) {
    booking.seats.forEach(s => {
      const seat = showSeats.find(item => item.id === s.id);
      if (seat) seat.status = 'sold';
      db.seatHolds.delete(s.id);
    });
  }

  res.json({ verified: true, booking_id: booking.id });
});

// Cancel Booking Endpoint
app.post('/booking/cancel/', (req, res) => {
  const { booking_id } = req.body;
  const booking = db.bookings.find(b => b.id === parseInt(booking_id, 10));

  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  if (booking.status === 'cancelled') {
    return res.status(400).json({ error: 'Booking is already cancelled' });
  }

  booking.status = 'cancelled';

  // Free up seats
  const showSeats = db.seats.get(booking.show.id);
  if (showSeats) {
    booking.seats.forEach(s => {
      const seat = showSeats.find(item => item.id === s.id);
      if (seat) seat.status = 'available';
    });
  }

  res.json({ ok: true, message: 'Ticket cancelled successfully. Refund of ₹' + booking.total_amount + ' initiated.' });
});

// Ticket Confirmation View
app.get('/booking/confirmation/:bookingId/', (req, res) => {
  const bookingId = parseInt(req.params.bookingId, 10);
  const booking = db.bookings.find(b => b.id === bookingId);

  if (!booking) {
    return res.status(404).send('Booking not found');
  }

  res.render('ticket_confirmation', { booking });
});

// My Bookings View
app.get('/booking/my-bookings/', (req, res) => {
  res.render('my_bookings', { bookings: db.bookings });
});

// Export app for serverless platforms like Vercel
export default app;

// Start Server if running directly
if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BookMySeat Server running on http://0.0.0.0:${PORT}`);
  });
}

