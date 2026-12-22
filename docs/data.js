// Dictionaries use [English, বাংলা]. District index follows the bundled ADM2 snapshot.
export const labels = [
  ['Barishal', 'বরিশাল'],
  ['Chattogram', 'চট্টগ্রাম'],
  ['Dhaka', 'ঢাকা'],
  ['Khulna', 'খুলনা'],
  ['Mymensingh', 'ময়মনসিংহ'],
  ['Rajshahi', 'রাজশাহী'],
  ['Rangpur', 'রংপুর'],
  ['Sylhet', 'সিলেট'],
]
export const names = `Bagerhat|বাগেরহাট|3|Coconut|নারকেল
Bandarban|বান্দরবান|1|Bananas|কলা
Barguna|বরগুনা|0|Mung beans|মুগ ডাল
Barishal|বরিশাল|0|Rice|ধান
Bhola|ভোলা|0|Soybeans|সয়াবিন
Bogura|বগুড়া|5|Chillies|মরিচ
Brahmanbaria|ব্রাহ্মণবাড়িয়া|1|Rice|ধান
Chandpur|চাঁদপুর|1|Hilsa|ইলিশ
Chattogram|চট্টগ্রাম|1|Vegetables|সবজি
Chuadanga|চুয়াডাঙ্গা|3|Maize|ভুট্টা
Cumilla|কুমিল্লা|1|Vegetables|সবজি
Cox’s Bazar|কক্সবাজার|1|Salt|লবণ
Dhaka|ঢাকা|2|Vegetables|সবজি
Dinajpur|দিনাজপুর|6|Litchi|লিচু
Faridpur|ফরিদপুর|2|Jute|পাট
Feni|ফেনী|1|Rice|ধান
Gaibandha|গাইবান্ধা|6|Maize|ভুট্টা
Gazipur|গাজীপুর|2|Jackfruit|কাঁঠাল
Gopalganj|গোপালগঞ্জ|2|Rice|ধান
Habiganj|হবিগঞ্জ|7|Tea|চা
Jamalpur|জামালপুর|4|Jute|পাট
Jashore|যশোর|3|Flowers|ফুল
Jhalakathi|ঝালকাঠি|0|Guava|পেয়ারা
Jhenaidah|ঝিনাইদহ|3|Bananas|কলা
Joypurhat|জয়পুরহাট|5|Potatoes|আলু
Khagrachhari|খাগড়াছড়ি|1|Turmeric|হলুদ
Khulna|খুলনা|3|Rice|ধান
Kishoreganj|কিশোরগঞ্জ|2|Boro rice|বোরো ধান
Kurigram|কুড়িগ্রাম|6|Maize|ভুট্টা
Kushtia|কুষ্টিয়া|3|Sugarcane|আখ
Lakshmipur|লক্ষ্মীপুর|1|Soybeans|সয়াবিন
Lalmonirhat|লালমনিরহাট|6|Maize|ভুট্টা
Madaripur|মাদারীপুর|2|Lentils|মসুর ডাল
Magura|মাগুরা|3|Onions|পেঁয়াজ
Manikganj|মানিকগঞ্জ|2|Mustard|সরিষা
Moulvibazar|মৌলভীবাজার|7|Tea|চা
Meherpur|মেহেরপুর|3|Cabbage|বাঁধাকপি
Munshiganj|মুন্সিগঞ্জ|2|Potatoes|আলু
Mymensingh|ময়মনসিংহ|4|Fish|মাছ
Naogaon|নওগাঁ|5|Rice|ধান
Narail|নড়াইল|3|Jute|পাট
Narayanganj|নারায়ণগঞ্জ|2|Vegetables|সবজি
Narsingdi|নরসিংদী|2|Bananas|কলা
Natore|নাটোর|5|Sugarcane|আখ
Chapainawabganj|চাঁপাইনবাবগঞ্জ|5|Mangoes|আম
Netrokona|নেত্রকোণা|4|Rice|ধান
Nilphamari|নীলফামারী|6|Potatoes|আলু
Noakhali|নোয়াখালী|1|Soybeans|সয়াবিন
Pabna|পাবনা|5|Milk|দুধ
Panchagarh|পঞ্চগড়|6|Tea|চা
Patuakhali|পটুয়াখালী|0|Watermelon|তরমুজ
Pirojpur|পিরোজপুর|0|Guava|পেয়ারা
Rajbari|রাজবাড়ী|2|Onions|পেঁয়াজ
Rajshahi|রাজশাহী|5|Mangoes|আম
Rangamati|রাঙামাটি|1|Pineapples|আনারস
Rangpur|রংপুর|6|Potatoes|আলু
Satkhira|সাতক্ষীরা|3|Shrimp|চিংড়ি
Shariatpur|শরীয়তপুর|2|Coriander|ধনে
Sherpur|শেরপুর|4|Rice|ধান
Sirajganj|সিরাজগঞ্জ|5|Milk|দুধ
Sunamganj|সুনামগঞ্জ|7|Boro rice|বোরো ধান
Sylhet|সিলেট|7|Tea|চা
Tangail|টাঙ্গাইল|2|Pineapples|আনারস
Thakurgaon|ঠাকুরগাঁও|6|Wheat|গম`
  .split('\n')
  .map((x) => x.split('|'))
export const ids = [12, 8, 61, 53, 26]
export const profiles = [
  {
    xy: [1828, 877],
    pop: 155.2,
    good: ['Garments', 'পোশাক'],
    craft: ['Rickshaw painting', 'রিকশাচিত্র'],
    river: ['Buriganga', 'বুড়িগঙ্গা'],
    note: [
      'Between the Buriganga waterfront and the newer business districts, commuters, rickshaw artists and garment workers depend on the same streets.',
      'বুড়িগঙ্গার ঘাট থেকে নতুন বাণিজ্যিক এলাকা পর্যন্ত একই পথের ওপর নির্ভর করেন যাত্রী, রিকশাশিল্পী আর পোশাকশ্রমিকেরা।',
    ],
    stats: [71, 68, 42, 65, 62, 56],
    risk: 22,
  },
  {
    xy: [2254, 1250],
    pop: 97.6,
    good: ['Machinery', 'যন্ত্রপাতি'],
    craft: ['Mezban feasts', 'মেজবান'],
    river: ['Karnaphuli', 'কর্ণফুলী'],
    note: [
      'On the Karnaphuli, vessel schedules affect freight crews and fish sellers alike. Shared mezban meals bring neighbours together.',
      'কর্ণফুলীতে জাহাজের সময়সূচি বন্দরকর্মী ও মাছ বিক্রেতা উভয়ের কাজেই প্রভাব ফেলে। মেজবানে মিলিত হন প্রতিবেশীরা।',
    ],
    stats: [69, 63, 50, 55, 60, 53],
    risk: 32,
  },
  {
    xy: [2260, 579],
    pop: 39.5,
    good: ['Tea', 'চা'],
    craft: ['Shital pati weaving', 'শীতলপাটি বুনন'],
    river: ['Surma', 'সুরমা'],
    note: [
      'Tea gardens rise above the Surma plain. Handwoven shital pati mats depend on murta plants, patient craft and access to buyers.',
      'সুরমার সমতল পেরিয়ে টিলায় চা-বাগান। শীতলপাটি বোনার জন্য চাই মুর্তা, কারিগরের শ্রম আর বিক্রির সুযোগ।',
    ],
    stats: [56, 51, 73, 69, 64, 49],
    risk: 46,
  },
  {
    xy: [1303, 723],
    pop: 30.4,
    good: ['Orchard produce', 'বাগানের ফল'],
    craft: ['Silk weaving', 'রেশম বুনন'],
    river: ['Padma', 'পদ্মা'],
    note: [
      'Beside the Padma, growers race the heat to get mangoes to market. Silk workshops need both skilled hands and reliable electricity.',
      'পদ্মার পাড়ে গরমে আম পাকার সঙ্গে সঙ্গেই বাজারে পাঠাতে হয়। রেশমের তাঁতে দক্ষ হাত আর নিরবচ্ছিন্ন বিদ্যুৎ দুটোই চাই।',
    ],
    stats: [60, 58, 63, 72, 67, 62],
    risk: 16,
  },
  {
    xy: [1590, 1122],
    pop: 27.2,
    good: ['Fish & shrimp', 'মাছ ও চিংড়ি'],
    craft: ['Jari and Sari songs', 'জারি ও সারি গান'],
    river: ['Rupsha', 'রূপসা'],
    note: [
      'From the Rupsha ghats to the mangrove fringe, boat crews and growers weigh the returns of brackish aquaculture against freshwater needs.',
      'রূপসার ঘাট থেকে সুন্দরবনের প্রান্ত পর্যন্ত লোনা পানির চিংড়ি চাষের লাভের সঙ্গে মিঠা পানির প্রয়োজন মেলাতে হয়।',
    ],
    stats: [57, 54, 60, 62, 61, 50],
    risk: 37,
  },
]
export const keys = ['jobs', 'access', 'nature', 'culture', 'trust', 'health']
export const metric = {
  jobs: ['Employment', 'কর্মসংস্থান'],
  access: ['Connectivity', 'যোগাযোগ'],
  nature: ['Environment', 'পরিবেশ'],
  culture: ['Culture', 'সংস্কৃতি'],
  trust: ['Public trust', 'জনআস্থা'],
  health: ['Wellbeing', 'জনকল্যাণ'],
  pop: ['Population', 'জনসংখ্যা'],
  income: ['Revenue', 'রাজস্ব'],
  risk: ['Hazard risk', 'দুর্যোগের ঝুঁকি'],
}
export const projectTypes = [
  {
    icon: 'road',
    title: ['Transport hub', 'পরিবহন কেন্দ্র'],
    cost: 65,
    time: 2,
    fx: { access: 12, jobs: 3, nature: -3 },
  },
  {
    icon: 'leaf',
    title: ['Canals & wetlands', 'খাল ও জলাভূমি'],
    cost: 48,
    time: 2,
    fx: { nature: 13, health: 3 },
  },
  {
    icon: 'factory',
    title: ['Producer cooperative', 'উৎপাদক সমবায়'],
    cost: 58,
    time: 2,
    fx: { jobs: 10, trust: 3, nature: -3 },
  },
  {
    icon: 'heart',
    title: ['Clinic & school', 'ক্লিনিক ও স্কুল'],
    cost: 72,
    time: 3,
    fx: { health: 14, trust: 5 },
  },
  {
    icon: 'lotus',
    title: ['Paid apprenticeships', 'শিক্ষানবিশ ভাতা'],
    cost: 35,
    time: 1,
    fx: { culture: 12, jobs: 2 },
  },
  {
    icon: 'bolt',
    title: ['Solar cold storage', 'সৌর হিমাগার'],
    cost: 82,
    time: 3,
    fx: { access: 6, nature: 4, jobs: 6 },
  },
]
export const policies = [
  {
    icon: 'leaf',
    title: ['Watershed protection', 'জলাধার সংরক্ষণ'],
    cost: 9,
    desc: [
      'Cuts seasonal risk by 12 points across all five districts.',
      'পাঁচ জেলায় মৌসুমি ঝুঁকি ১২ পয়েন্ট কমে।',
    ],
  },
  {
    icon: 'trade',
    title: ['Freight subsidy', 'পণ্য পরিবহনে ভর্তুকি'],
    cost: 12,
    desc: [
      'Adds 12 capacity on every route. Higher traffic strains the environment.',
      'প্রতি পথে ধারণক্ষমতা ১২ বাড়ে। বেশি যানবাহনে পরিবেশের ওপর চাপ বাড়ে।',
    ],
  },
  {
    icon: 'people',
    title: ['Community grants', 'সামাজিক অনুদান'],
    cost: 13,
    desc: [
      'Every month each district gains 1 trust and 1 culture.',
      'প্রতি মাসে প্রতি জেলায় জনআস্থা ও সংস্কৃতি ১ করে বাড়ে।',
    ],
  },
]
export const seasons = [
  ['Summer', 'গ্রীষ্ম'],
  ['Monsoon', 'বর্ষা'],
  ['Autumn', 'শরৎ'],
  ['Late autumn', 'হেমন্ত'],
  ['Winter', 'শীত'],
  ['Spring', 'বসন্ত'],
]
export const banglaMonths =
  'Boishakh Joishtho Asharh Srabon Bhadro Ashwin Kartik Agrahayan Poush Magh Falgun Chaitra'
    .split(' ')
    .map((e, i) => [
      e,
      'বৈশাখ জ্যৈষ্ঠ আষাঢ় শ্রাবণ ভাদ্র আশ্বিন কার্তিক অগ্রহায়ণ পৌষ মাঘ ফাল্গুন চৈত্র'.split(' ')[
        i
      ],
    ])
export const months =
  'April May June July August September October November December January February March'
    .split(' ')
    .map((e, i) => [
      e,
      'এপ্রিল মে জুন জুলাই আগস্ট সেপ্টেম্বর অক্টোবর নভেম্বর ডিসেম্বর জানুয়ারি ফেব্রুয়ারি মার্চ'.split(
        ' ',
      )[i],
    ])
