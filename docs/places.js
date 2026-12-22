// Field notes. Examples are shared across districts and are not exclusive identities.
// Revenue peaks are simplified game assumptions, indexed from Boishakh (0).
export const notes = `Pasur|পশুর|Gazi songs|গাজীর গান
Sangu|সাঙ্গু|Sangrai celebrations|সাংগ্রাই উৎসব
Bishkhali|বিষখালী|Kavigan|কবিগান
Kirtankhola|কীর্তনখোলা|Bhatiyali singing|ভাটিয়ালি গান
Tentulia|তেঁতুলিয়া|Halkhata|হালখাতা
Karatoya|করতোয়া|Jatra theatre|যাত্রাপালা
Titas|তিতাস|Classical music|শাস্ত্রীয় সংগীত
Dakatia|ডাকাতিয়া|Local theatre|নাট্যচর্চা
Karnaphuli|কর্ণফুলী|Mezban feasts|মেজবান
Mathabhanga|মাথাভাঙ্গা|Murshidi songs|মুর্শিদি গান
Gumti|গোমতী|Puthi recitation|পুঁথিপাঠ
Bakkhali|বাঁকখালী|Ramu’s Buddhist heritage|রামুর বৌদ্ধ ঐতিহ্য
Buriganga|বুড়িগঙ্গা|Rickshaw painting|রিকশাচিত্র
Punarbhaba|পুনর্ভবা|Panchali recitals|পাঁচালি
Padma|পদ্মা|Baul songs|বাউল গান
Muhuri|মুহুরী|Khana’s sayings|খনার বচন
Ghaghat|ঘাঘট|Wedding songs|বিয়ের গান
Turag|তুরাগ|Nabanna harvest festival|নবান্ন
Madhumati|মধুমতী|Sari songs|সারি গান
Khowai|খোয়াই|Fakiri music|ফকিরি গান
Old Brahmaputra|পুরাতন ব্রহ্মপুত্র|Gunai Bibi ballads|গুনাই বিবির গান
Bhairab|ভৈরব|Jari songs|জারি গান
Bishkhali|বিষখালী|Baromashi songs|বারোমাসি গান
Nabaganga|নবগঙ্গা|Date palm jaggery making|খেজুরের গুড় তৈরি
Little Jamuna|ছোট যমুনা|Marfati songs|মারফতি গান
Chengi|চেঙ্গী|Biju celebrations|বিজু উৎসব
Rupsha|রূপসা|Jari and Sari songs|জারি ও সারি গান
Dhanu|ধনু|Mymensingh ballads|ময়মনসিংহ গীতিকা
Dharla|ধরলা|Bhawaiya singing|ভাওয়াইয়া গান
Gorai|গড়াই|Baul music|বাউল গান
Meghna|মেঘনা|Palagan|পালাগান
Teesta|তিস্তা|Women’s festival songs|মেয়েলি গীত
Arial Khan|আড়িয়াল খাঁ|Gazi songs|গাজীর গান
Nabaganga|নবগঙ্গা|Jatra theatre|যাত্রা
Dhaleshwari|ধলেশ্বরী|Wedding songs|বিয়ের গান
Manu|মনু|Dhamail|ধামাইল
Bhairab|ভৈরব|Baul music|বাউল গান
Dhaleshwari|ধলেশ্বরী|Kavigan|কবিগান
Old Brahmaputra|পুরাতন ব্রহ্মপুত্র|Mymensingh ballads|ময়মনসিংহ গীতিকা
Atrai|আত্রাই|Bhatiyali singing|ভাটিয়ালি গান
Chitra|চিত্রা|Kavigan|কবিগান
Shitalakshya|শীতলক্ষ্যা|Jamdani weaving|জামদানি বুনন
Meghna|মেঘনা|Jamai Shashthi|জামাইষষ্ঠী
Baral|বড়াল|Manasa songs|মনসার গান
Mahananda|মহানন্দা|Gambhira|গম্ভীরা
Someshwari|সোমেশ্বরী|Ballad performance|পালাগান
Teesta|তিস্তা|Bhawaiya singing|ভাওয়াইয়া গান
Meghna|মেঘনা|Jatra theatre|যাত্রা
Ichamati|ইছামতী|Dhua songs|ধুয়া গান
Karatoya|করতোয়া|Bhawaiya singing|ভাওয়াইয়া গান
Andharmanik|আন্ধারমানিক|Puppetry|পুতুলনাচ
Baleshwar|বলেশ্বর|Gunai Bibi ballads|গুনাই বিবির গান
Chandana|চন্দনা|Murshidi songs|মুর্শিদি গান
Padma|পদ্মা|Silk weaving|রেশম বুনন
Kassalong|কাসালং|Biju celebrations|বিজু উৎসব
Ghaghat|ঘাঘট|Palagan|পালাগান
Kalindi|কালিন্দী|Boat races|নৌকাবাইচ
Padma|পদ্মা|Chaitra Sankranti|চৈত্রসংক্রান্তি
Bhogai|ভোগাই|Rain songs|বৃষ্টির গান
Jamuna|যমুনা|Bhatiyali singing|ভাটিয়ালি গান
Jadukata|যাদুকাটা|Dhamail|ধামাইল
Surma|সুরমা|Shital pati weaving|শীতলপাটি বুনন
Lohajang|লৌহজং|Tangail weaving|টাঙ্গাইলের তাঁত
Tangon|টাঙ্গন|Bhawaiya singing|ভাওয়াইয়া গান`
  .split('\n')
  .map((e) => e.split('|'))
export const peaks = {
  Mangoes: [1, 2, 3],
  Litchi: [1, 2],
  Rice: [0, 1, 7, 8],
  'Boro rice': [0, 1],
  Potatoes: [9, 10, 11],
  Jute: [3, 4, 5],
  Pineapples: [1, 2, 3],
  Chillies: [9, 10, 11],
  Watermelon: [11, 0, 1],
  Jackfruit: [1, 2, 3],
  Guava: [3, 4],
  Wheat: [11, 0],
  Tea: [2, 3, 4, 5],
  Flowers: [9, 10],
  Mustard: [9, 10],
  Onions: [10, 11, 0],
  Cabbage: [8, 9, 10],
  Coriander: [8, 9, 10],
  Maize: [11, 0, 1],
  Soybeans: [0, 1],
  Lentils: [10, 11],
  Salt: [8, 9, 10, 11, 0],
  Sugarcane: [8, 9, 10],
  'Mung beans': [0, 1],
}
