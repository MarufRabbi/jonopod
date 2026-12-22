// Each branch has an up-front cost, an immediate effect and a two-month follow-up.
const caseFile = (place, title, story, a, b) => ({ place, title, story, options: [a, b] })
const option = (name, cost, fx, after, follow) => ({ name, cost, fx, after, follow })
export const stories = [
  caseFile(
    0,
    ['Streets of Old Dhaka', 'পুরান ঢাকার পথ'],
    [
      'Rickshaw driver Selim needs a safe stand near the ghat. Storekeepers fear losing space to unload goods. Who gets the kerb?',
      'ঘাটের কাছে নিরাপদ স্ট্যান্ড চান রিকশাচালক সেলিম। দোকানিদের ভয়, পণ্য নামানোর জায়গা কমবে। রাস্তার ধার কীভাবে ভাগ হবে?',
    ],
    option(
      ['Build a shared stand', 'যৌথ স্ট্যান্ড তৈরি'],
      24,
      { access: 6, trust: 3 },
      { jobs: 3 },
      [
        'Shorter queues bring more passengers to Selim. Shops now share a loading bay.',
        'সারি ছোট হওয়ায় সেলিমের যাত্রী বাড়ে। দোকানিরা একসঙ্গে পণ্য নামান।',
      ],
    ),
    option(
      ['Reserve mornings for deliveries', 'সকালে শুধু পণ্য নামানো'],
      0,
      { jobs: 4, trust: -2 },
      { access: 3 },
      [
        'Shop queues clear earlier, but morning commuters walk farther.',
        'দোকানের ভিড় আগেই কমে, তবে সকালের যাত্রীদের বেশি হাঁটতে হয়।',
      ],
    ),
  ),
  caseFile(
    2,
    ['When the Surma rises', 'সুরমার পানি বাড়লে'],
    [
      'Teacher Lipa proposes a school boat. Tea workers say the flooded footpath is their only link to the clinic.',
      'শিক্ষক লিপা স্কুলের জন্য নৌকা চান। চা-শ্রমিকেরা বলছেন, ডুবে যাওয়া পথটিই ক্লিনিকে যাওয়ার একমাত্র রাস্তা।',
    ],
    option(['Hire a shared boat', 'যৌথ নৌকা ভাড়া'], 16, { health: 5 }, { trust: 3 }, [
      'Families agree on a timetable for lessons and clinic trips.',
      'পড়া আর চিকিৎসার জন্য আলাদা নৌকার সময় ঠিক করেছেন অভিভাবকেরা।',
    ]),
    option(['Raise the footpath', 'পথ উঁচু করা'], 32, { access: 7, nature: -2 }, { health: 5 }, [
      'The clinic is closer again. A culvert is still needed for drainage.',
      'ক্লিনিকে যাওয়া সহজ হয়েছে। পানি সরাতে এখনও কালভার্ট দরকার।',
    ]),
  ),
  caseFile(
    3,
    ['A race to market', 'বাজারে যাওয়ার তাড়া'],
    [
      'Orchard owner Bela needs ventilated crates. Drivers prefer a later departure so smaller farms can fill a truck.',
      'বাগানমালিক বেলার দরকার বাতাস চলাচল করে এমন ঝুড়ি। ছোট চাষিদের ফল নিতে চালকেরা দেরিতে ছাড়তে চান।',
    ],
    option(
      ['Buy reusable crates', 'পুনর্ব্যবহারযোগ্য ঝুড়ি কেনা'],
      19,
      { jobs: 4, nature: 3 },
      { access: 3 },
      [
        'Fewer bruised mangoes mean buyers renew their orders.',
        'কম আম থেঁতলে যাওয়ায় ক্রেতারা আবারও অর্ডার দেন।',
      ],
    ),
    option(['Pool the loads', 'একসঙ্গে ফল পাঠানো'], 0, { trust: 4, access: -2 }, { jobs: 3 }, [
      'Smaller growers reach wholesalers together, though ripe fruit still spoils.',
      'ছোট চাষিরা একসঙ্গে পাইকারের কাছে পৌঁছান, তবে কিছু পাকা ফল নষ্ট হয়।',
    ]),
  ),
  caseFile(
    4,
    ['A question of salt', 'নোনা পানির প্রশ্ন'],
    [
      'Rice grower Sabina wants the sluice kept shut. Shrimp farmers depend on tidal water to supply their ponds.',
      'ধানচাষি সাবিনা বাঁধের ফটক বন্ধ রাখতে চান। চিংড়িচাষিদের ঘেরে দরকার জোয়ারের পানি।',
    ],
    option(
      ['Protect the rice fields', 'ধানের জমি রক্ষা'],
      8,
      { nature: 6, jobs: -2 },
      { health: 4 },
      [
        'Fresh water lasts longer. Pond workers ask for alternative work.',
        'মিঠা পানি বেশি দিন থাকে। ঘেরের শ্রমিকেরা অন্য কাজ চান।',
      ],
    ),
    option(['Fit timed gates', 'সময় মেনে ফটক খোলা'], 27, { jobs: 5, access: 2 }, { nature: 2 }, [
      'Shared gate duty keeps salt away from most seedbeds.',
      'পালাক্রমে ফটক পাহারা দিয়ে বেশির ভাগ বীজতলায় লবণ ঠেকানো গেছে।',
    ]),
  ),
  caseFile(
    1,
    ['Night shift at the port', 'বন্দরের রাতের পালা'],
    [
      'A backlog on the Karnaphuli is delaying imports. Residents ask dispatcher Rana to keep trucks off their street at night.',
      'কর্ণফুলীতে জাহাজের জটে আমদানি পণ্য আটকে আছে। রাতে পাড়ার রাস্তা দিয়ে ট্রাক না চালাতে রানাকে অনুরোধ করেছেন বাসিন্দারা।',
    ],
    option(['Rent a staging yard', 'অপেক্ষার জন্য মাঠ ভাড়া'], 25, { access: 6 }, { trust: 4 }, [
      'Fewer engines idle beside homes. Drivers now rest in the yard.',
      'বাড়ির পাশে ইঞ্জিনের আওয়াজ কমেছে। চালকেরা মাঠে বিশ্রাম নেন।',
    ]),
    option(
      ['Add a night shift', 'রাতের পালা বাড়ানো'],
      0,
      { jobs: 6, health: -3 },
      { access: 3, trust: -2 },
      [
        'The queue clears but families report broken sleep.',
        'জট কমে, তবে অনেক পরিবার ঘুমের সমস্যার কথা বলে।',
      ],
    ),
  ),
  caseFile(
    0,
    ['The painter’s bench', 'শিল্পীর কাজের ঘর'],
    [
      'Artist Rehana can train two young rickshaw painters. A fleet owner wants a large batch of inexpensive printed panels.',
      'শিল্পী রেহানা দুজনকে রিকশাচিত্র শেখাতে পারেন। এক মালিক কম দামে অনেক ছাপা প্যানেল চান।',
    ],
    option(['Pay for studio time', 'প্রশিক্ষণের খরচ দেওয়া'], 18, { culture: 7 }, { jobs: 3 }, [
      'Both apprentices earn their first independent commissions.',
      'দুই শিক্ষানবিশই নিজেদের প্রথম কাজের বরাত পান।',
    ]),
    option(
      ['License the design locally', 'স্থানীয়ভাবে নকশার অনুমতি'],
      4,
      { jobs: 4, culture: -2 },
      { trust: 3 },
      [
        'Royalties support Rehana, but less hand painting gets done.',
        'স্বত্বের আয় রেহানাকে সাহায্য করে, হাতে আঁকার কাজ কমে।',
      ],
    ),
  ),
  caseFile(
    1,
    ['A neighbourhood mezban', 'পাড়ার মেজবান'],
    [
      'The cooks need space for a shared meal. Traders worry about closing the lane on market day.',
      'মেজবানের রান্নার জায়গা দরকার। হাটের দিন গলি বন্ধ হওয়া নিয়ে চিন্তায় ব্যবসায়ীরা।',
    ],
    option(['Rent the school courtyard', 'স্কুলের উঠান ভাড়া'], 13, { culture: 5 }, { trust: 4 }, [
      'Volunteer cooks keep the lane open and host older neighbours.',
      'স্বেচ্ছাসেবকেরা গলি খোলা রেখেই বয়স্ক প্রতিবেশীদের আপ্যায়ন করেন।',
    ]),
    option(
      ['Use the lane after market', 'হাটের পর গলিতে আয়োজন'],
      0,
      { culture: 3, access: -2 },
      { jobs: 2 },
      [
        'Traders join in after closing and supply produce to the cooks.',
        'দোকান বন্ধ করে ব্যবসায়ীরা যোগ দেন আর রান্নার উপকরণ দেন।',
      ],
    ),
  ),
  caseFile(
    2,
    ['Weaving a future', 'পাটির ভবিষ্যৎ'],
    [
      'Shital pati weavers want to restore a murta grove. A buyer offers cash now for a rush order.',
      'শীতলপাটির কারিগরেরা মুর্তার বাগান ফিরিয়ে আনতে চান। এক ক্রেতা জরুরি অর্ডারের জন্য এখনই টাকা দেবেন।',
    ],
    option(['Restore the grove', 'মুর্তার বাগান পুনরুদ্ধার'], 21, { nature: 5 }, { culture: 6 }, [
      'Young weavers help tend the new plants while learning the craft.',
      'পাটি বুনতে শেখার ফাঁকে নবীন কারিগরেরা গাছের যত্ন নেন।',
    ]),
    option(['Take the order', 'অর্ডার নেওয়া'], 0, { jobs: 6, nature: -3 }, { culture: 2 }, [
      'Extra income helps families buy tools, but stalks are scarce.',
      'বাড়তি আয়ে সরঞ্জাম কেনা যায়, তবে মুর্তার অভাব দেখা দেয়।',
    ]),
  ),
  caseFile(
    3,
    ['Water for silk', 'রেশমের জন্য পানি'],
    [
      'A silk dyer asks for a shared washhouse. Residents downstream want stricter limits on wastewater.',
      'রেশম রাঙাতে যৌথ ধোয়ার ঘর চান কারিগর। ভাটির বাসিন্দারা বর্জ্য পানির ওপর কড়াকড়ি চান।',
    ],
    option(
      ['Install a filter', 'পরিশোধন যন্ত্র বসানো'],
      26,
      { nature: 5, health: 3 },
      { culture: 4 },
      [
        'Dyers keep their colours and the canal runs clearer.',
        'রং অটুট থাকে, খালের পানিও পরিষ্কার হয়।',
      ],
    ),
    option(
      ['Limit washing hours', 'ধোয়ার সময় কমানো'],
      0,
      { nature: 6, jobs: -3 },
      { health: 3 },
      [
        'Less waste reaches the canal but some orders arrive late.',
        'খালে বর্জ্য কমে, তবে কিছু কাজ সময়মতো শেষ হয় না।',
      ],
    ),
  ),
  caseFile(
    4,
    ['Voices on the Rupsha', 'রূপসার গান'],
    [
      'Boat crews propose a Sari song gathering. The landing is already crowded with fish baskets.',
      'মাঝিরা সারি গানের আসর বসাতে চান। ঘাটে মাছের ঝুড়িতেই জায়গা ভরে যায়।',
    ],
    option(['Book a second landing', 'অন্য ঘাট ভাড়া'], 14, { culture: 6 }, { access: 3 }, [
      'Crews record songs with permission while the auction continues.',
      'নিলাম চলার সময় শিল্পীদের অনুমতি নিয়ে গান রেকর্ড করেন মাঝিরা।',
    ]),
    option(['Sing after the auction', 'নিলামের পর আসর'], 0, { trust: 3 }, { culture: 3 }, [
      'Vendors stay to listen, though early crews miss the performance.',
      'বিক্রেতারা গান শোনেন, তবে সকালের মাঝিরা চলে গেছেন।',
    ]),
  ),
  caseFile(
    3,
    ['A dry spell', 'খরার সময়'],
    [
      'Nursery workers need water. Students suggest drip lines, while growers favour an extra pump.',
      'চারাগাছের জন্য পানি দরকার। শিক্ষার্থীরা ফোঁটা সেচের প্রস্তাব দেন, চাষিরা চান আরেকটি পাম্প।',
    ],
    option(['Fit drip lines', 'ফোঁটা সেচ চালু'], 24, { nature: 7 }, { jobs: 3 }, [
      'Young trees survive on smaller water rations.',
      'অল্প পানিতেও চারা বেঁচে থাকে।',
    ]),
    option(['Share a pump', 'যৌথ পাম্প চালানো'], 5, { jobs: 5, nature: -4 }, { trust: 3 }, [
      'Neighbours share the harvest and a higher power bill.',
      'ফসলের সঙ্গে বিদ্যুতের বাড়তি খরচও ভাগ করে নেন প্রতিবেশীরা।',
    ]),
  ),
  caseFile(
    0,
    ['Last bus home', 'বাড়ি ফেরার শেষ বাস'],
    [
      'Garment workers want a late bus. Drivers need a guaranteed fare to extend their shift.',
      'পোশাকশ্রমিকেরা রাতের বাস চান। বাড়তি সময় কাজ করতে চালকেরা ভাড়ার নিশ্চয়তা চান।',
    ],
    option(['Guarantee fares', 'ভাড়ার নিশ্চয়তা'], 20, { access: 6 }, { health: 5 }, [
      'More workers get home in time to eat with their families.',
      'আরও বেশি শ্রমিক পরিবারের সঙ্গে খাওয়ার সময় পান।',
    ]),
    option(
      ['Coordinate factory hours', 'কারখানার সময় মেলানো'],
      0,
      { jobs: -2, access: 3 },
      { trust: 4 },
      [
        'An earlier closing time helps riders but trims overtime pay.',
        'আগে ছুটি পেয়ে বাস ধরতে পারেন কর্মীরা, বাড়তি আয় কমে।',
      ],
    ),
  ),
  caseFile(
    4,
    ['Before the storm', 'ঝড়ের আগে'],
    [
      'A shelter committee wants a raised ramp. Fishers need moorings secured before high winds arrive.',
      'আশ্রয়কেন্দ্রের জন্য উঁচু ঢালু পথ চায় কমিটি। ঝোড়ো হাওয়ার আগে জেলেদের নৌকা বাঁধতে হবে।',
    ],
    option(['Build an accessible ramp', 'সবার জন্য ঢালু পথ'], 22, { health: 6 }, { trust: 5 }, [
      'Wheelchair users lead a successful evacuation drill.',
      'হুইলচেয়ার ব্যবহারকারীদের নেতৃত্বে নিরাপদে সরে যাওয়ার মহড়া হয়।',
    ]),
    option(['Organise a mooring crew', 'নৌকা বাঁধার দল গঠন'], 0, { access: 4 }, { jobs: 3 }, [
      'Boats are secure. The ramp remains on the committee agenda.',
      'নৌকাগুলো নিরাপদ। ঢালু পথ নিয়ে আলোচনা চলবে।',
    ]),
  ),
  caseFile(
    2,
    ['The tea run', 'চা পরিবহন'],
    [
      'Pickers ask for shaded rest stops. A haulier wants that roadside space for loading tea leaves.',
      'শ্রমিকেরা ছায়ায় বিশ্রামের জায়গা চান। পরিবহনকারী সেখানে চা পাতা তুলতে চান।',
    ],
    option(
      ['Provide shaded rest stops', 'ছায়ায় বিশ্রামের ব্যবস্থা'],
      12,
      { health: 6 },
      { jobs: 2 },
      [
        'Regular breaks help crews finish the afternoon round.',
        'নিয়মিত বিরতিতে বিকেলের কাজ সময়মতো শেষ হয়।',
      ],
    ),
    option(
      ['Keep a timed loading bay', 'নির্দিষ্ট সময়ে পণ্য তোলা'],
      0,
      { access: 5, trust: -2 },
      { jobs: 3 },
      [
        'Less tea waits in the sun. The team still needs shade.',
        'রোদে কম পাতা পড়ে থাকে। শ্রমিকদের ছায়া এখনও দরকার।',
      ],
    ),
  ),
  caseFile(
    1,
    ['A hillside drain', 'পাহাড়ের নালা'],
    [
      'Residents report a blocked drain above a busy road. Engineers can clear it quickly or plant the slope as well.',
      'ব্যস্ত রাস্তার উপরে নালা বন্ধ। প্রকৌশলীরা দ্রুত নালা পরিষ্কার করতে পারেন, অথবা সঙ্গে ঢালে গাছও লাগাতে পারেন।',
    ],
    option(
      ['Clear and replant', 'পরিষ্কার করে গাছ লাগানো'],
      28,
      { nature: 7 },
      { health: 3, trust: 3 },
      [
        'Roots begin to hold soil and neighbours monitor the drain.',
        'শিকড় মাটি ধরে রাখে, বাসিন্দারা নালায় নজর রাখেন।',
      ],
    ),
    option(['Clear the drain today', 'আজই নালা পরিষ্কার'], 0, { access: 5 }, { nature: -2 }, [
      'The road reopens but loose silt is already returning.',
      'রাস্তা খুলেছে, তবে আবারও পলি জমছে।',
    ]),
  ),
]
