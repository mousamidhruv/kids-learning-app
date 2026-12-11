// All learning content for both children. Every audio key resolves through
// AUDIO (assets-index) to a pre-recorded clip; every img key resolves
// through IMG to a real photo stored with the app.

export type Item = {
  key: string;
  big?: string;
  en?: string;
  bn?: string;
  img?: string;
  audioEn?: string;
  audioBn?: string;
  color?: string;
  shape?: string;
};

const enWords: [string, string][] = [
  ["Apple", "apple"], ["Ball", "ball"], ["Cat", "cat"], ["Dog", "dog"],
  ["Elephant", "elephant"], ["Fish", "fish"], ["Grapes", "grapes"], ["Hen", "hen"],
  ["Ice cream", "icecream"], ["Juice", "juice"], ["Kite", "kite"], ["Lion", "lion"],
  ["Mango", "mango"], ["Nose", "nose"], ["Orange", "orange"], ["Parrot", "parrot"],
  ["Queen", "queen"], ["Rabbit", "rabbit"], ["Sun", "sun"], ["Tiger", "tiger"],
  ["Umbrella", "umbrella"], ["Violin", "violin"], ["Watermelon", "watermelon"],
  ["Xylophone", "xylophone"], ["Yak", "yak"], ["Zebra", "zebra"],
];

export const EN_LETTERS: Item[] = enWords.map(([word, img], i) => {
  const letter = String.fromCharCode(65 + i);
  return {
    key: `en-${letter}`,
    big: letter,
    en: word,
    img,
    audioEn: `en-${letter.toLowerCase()}`,
  };
});

const bnVowelData: [string, string, string | undefined][] = [
  ["অ", "অজগর", "snake"], ["আ", "আম", "mango"], ["ই", "ইঁদুর", "mouse"],
  ["ঈ", "ঈগল", "eagle"], ["উ", "উট", "camel"], ["ঊ", "ঊষা", undefined],
  ["ঋ", "ঋতু", undefined], ["এ", "একতারা", undefined], ["ঐ", "ঐরাবত", "elephant"],
  ["ও", "ওলকপি", undefined], ["ঔ", "ঔষধ", undefined],
];

export const BN_VOWELS: Item[] = bnVowelData.map(([letter, word, img], i) => ({
  key: `bnv-${letter}`,
  big: letter,
  bn: word,
  img,
  audioBn: `bn-v${String(i + 1).padStart(2, "0")}`,
}));

// [letter, example word, image, audio file number in bn-cNN]
const bnConsData: [string, string, string | undefined, number][] = [
  ["ক", "কলা", "banana", 1], ["খ", "খরগোশ", "rabbit", 2], ["গ", "গরু", "cow", 3],
  ["ঘ", "ঘোড়া", "horse", 4], ["ঙ", "ব্যাঙ", "frog", 5], ["চ", "চাঁদ", "moon", 6],
  ["ছ", "ছাগল", "goat", 7], ["জ", "জাহাজ", "ship", 8], ["ঝ", "ঝুড়ি", "basket", 9],
  ["ঞ", "মিঞা", undefined, 39], ["ট", "টমেটো", "tomato", 10], ["ঠ", "ঠেলাগাড়ি", undefined, 11],
  ["ড", "ডিম", "egg", 12], ["ঢ", "ঢাক", "drum", 13], ["ণ", "হরিণ", "deer", 14],
  ["ত", "তরমুজ", "watermelon", 15], ["থ", "থলি", undefined, 16], ["দ", "দোয়েল", "bird", 17],
  ["ধ", "ধান", undefined, 18], ["ন", "নৌকা", "boat", 19], ["প", "পাখি", "bird", 20],
  ["ফ", "ফুল", "flower", 21], ["ব", "বাঘ", "tiger", 22], ["ভ", "ভাল্লুক", "bear", 23],
  ["ম", "ময়ূর", "peacock", 24], ["য", "যব", undefined, 25], ["র", "রংধনু", "rainbow", 26],
  ["ল", "লেবু", "lemon", 27], ["শ", "শাপলা", "waterlily", 28], ["ষ", "ষাঁড়", "bull", 29],
  ["স", "সিংহ", "lion", 30], ["হ", "হাঁস", "duck", 31], ["ড়", "গাড়ি", "car", 32],
  ["ঢ়", "আষাঢ়", undefined, 33], ["য়", "পয়সা", undefined, 34], ["ৎ", "উৎসব", undefined, 35],
  ["ং", "রং", undefined, 36], ["ঃ", "দুঃখ", undefined, 37], ["ঁ", "চাঁদ", "moon", 38],
];

export const BN_CONSONANTS: Item[] = bnConsData.map(([letter, word, img, n]) => ({
  key: `bnc-${letter}`,
  big: letter,
  bn: word,
  img,
  audioBn: `bn-c${String(n).padStart(2, "0")}`,
}));

const enNumWords = [
  "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
  "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen",
  "Eighteen", "Nineteen", "Twenty",
];
const bnNumWords = [
  "এক", "দুই", "তিন", "চার", "পাঁচ", "ছয়", "সাত", "আট", "নয়", "দশ",
  "এগারো", "বারো", "তেরো", "চৌদ্দ", "পনেরো", "ষোলো", "সতেরো", "আঠারো", "উনিশ", "বিশ",
];
const bnDigits = ["১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯", "১০", "১১", "১২", "১৩", "১৪", "১৫", "১৬", "১৭", "১৮", "১৯", "২০"];

export const NUMBERS: Item[] = enNumWords.map((word, i) => ({
  key: `num-${i + 1}`,
  big: `${i + 1} · ${bnDigits[i]}`,
  en: word,
  bn: bnNumWords[i],
  audioEn: `num-en-${String(i + 1).padStart(2, "0")}`,
  audioBn: `num-bn-${String(i + 1).padStart(2, "0")}`,
}));

const colourData: [string, string, string, string][] = [
  ["Red", "লাল", "red", "#EF4444"], ["Blue", "নীল", "blue", "#3B82F6"],
  ["Green", "সবুজ", "green", "#22C55E"], ["Yellow", "হলুদ", "yellow", "#FACC15"],
  ["Orange", "কমলা", "orange", "#F97316"], ["Pink", "গোলাপি", "pink", "#EC4899"],
  ["Purple", "বেগুনি", "purple", "#8B5CF6"], ["Black", "কালো", "black", "#262626"],
  ["White", "সাদা", "white", "#F8FAFC"], ["Brown", "বাদামি", "brown", "#92400E"],
];

export const COLOURS: Item[] = colourData.map(([en, bn, slug, hex]) => ({
  key: `col-${slug}`,
  en,
  bn,
  color: hex,
  audioEn: `col-en-${slug}`,
  audioBn: `col-bn-${slug}`,
}));

const shapeData: [string, string, string][] = [
  ["Circle", "বৃত্ত", "circle"], ["Square", "বর্গক্ষেত্র", "square"],
  ["Triangle", "ত্রিভুজ", "triangle"], ["Rectangle", "আয়তক্ষেত্র", "rectangle"],
  ["Star", "তারা", "star"], ["Heart", "হৃদয়", "heart"],
  ["Oval", "ডিম্বাকৃতি", "oval"], ["Diamond", "রম্বস", "diamond"],
];

export const SHAPES: Item[] = shapeData.map(([en, bn, slug]) => ({
  key: `shp-${slug}`,
  en,
  bn,
  shape: slug,
  audioEn: `shp-en-${slug}`,
  audioBn: `shp-bn-${slug}`,
}));

const pair = (
  prefix: string,
  data: [string, string, string | undefined][],
): Item[] =>
  data.map(([en, bn, img]) => {
    const slug = en.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
    return {
      key: `${prefix}-${slug}`,
      en,
      bn,
      img,
      audioEn: `${prefix}-en-${slug}`,
      audioBn: `${prefix}-bn-${slug}`,
    };
  });

export const FRUITS: Item[] = pair("fru", [
  ["Apple", "আপেল", "apple"], ["Banana", "কলা", "banana"], ["Mango", "আম", "mango"],
  ["Orange", "কমলা", "orange"], ["Grapes", "আঙুর", "grapes"],
  ["Watermelon", "তরমুজ", "watermelon"], ["Lemon", "লেবু", "lemon"],
  ["Pineapple", "আনারস", "pineapple"], ["Papaya", "পেঁপে", "papaya"],
  ["Jackfruit", "কাঁঠাল", "jackfruit"],
]);

export const VEGETABLES: Item[] = pair("veg", [
  ["Tomato", "টমেটো", "tomato"], ["Potato", "আলু", "potato"], ["Carrot", "গাজর", "carrot"],
  ["Pumpkin", "মিষ্টি কুমড়া", "pumpkin"], ["Cauliflower", "ফুলকপি", "cauliflower"],
  ["Eggplant", "বেগুন", "eggplant"], ["Cucumber", "শসা", "cucumber"],
  ["Onion", "পেঁয়াজ", undefined],
]);

export const ANIMALS: Item[] = pair("ani", [
  ["Cow", "গরু", "cow"], ["Goat", "ছাগল", "goat"], ["Horse", "ঘোড়া", "horse"],
  ["Tiger", "বাঘ", "tiger"], ["Lion", "সিংহ", "lion"], ["Elephant", "হাতি", "elephant"],
  ["Monkey", "বানর", "monkey"], ["Dog", "কুকুর", "dog"], ["Cat", "বিড়াল", "cat"],
  ["Deer", "হরিণ", "deer"], ["Bear", "ভাল্লুক", "bear"], ["Bull", "ষাঁড়", "bull"],
]);

export const BIRDS: Item[] = pair("brd", [
  ["Parrot", "টিয়া পাখি", "parrot"], ["Hen", "মুরগি", "hen"], ["Duck", "হাঁস", "duck"],
  ["Eagle", "ঈগল", "eagle"], ["Peacock", "ময়ূর", "peacock"], ["Crow", "কাক", "crow"],
  ["Pigeon", "পায়রা", "pigeon"], ["Owl", "পেঁচা", "owl"],
]);

export const BODY_PARTS: Item[] = pair("bod", [
  ["Head", "মাথা", undefined], ["Eye", "চোখ", "eye"], ["Ear", "কান", undefined],
  ["Nose", "নাক", "nose"], ["Mouth", "মুখ", undefined], ["Teeth", "দাঁত", undefined],
  ["Hand", "হাত", "hand"], ["Finger", "আঙুল", undefined], ["Leg", "পা", undefined],
  ["Hair", "চুল", "hair"],
]);

export const SIMPLE_WORDS: Item[] = pair("wrd", [
  ["Book", "বই", "book"], ["School", "স্কুল", "school"], ["Water", "জল", "water"],
  ["Milk", "দুধ", "milk"], ["Sun", "সূর্য", "sun"], ["Moon", "চাঁদ", "moon"],
  ["Star", "তারা", "star"], ["Flower", "ফুল", "flower"], ["Ball", "বল", "ball"],
  ["Fish", "মাছ", "fish"], ["Tree", "গাছ", "tree"], ["House", "বাড়ি", "house"],
]);

const dayData: [string, string][] = [
  ["Saturday", "শনিবার"], ["Sunday", "রবিবার"], ["Monday", "সোমবার"],
  ["Tuesday", "মঙ্গলবার"], ["Wednesday", "বুধবার"], ["Thursday", "বৃহস্পতিবার"],
  ["Friday", "শুক্রবার"],
];

export const DAYS: Item[] = dayData.map(([en, bn], i) => ({
  key: `day-${i}`,
  en,
  bn,
  audioEn: `day-en-${i}`,
  audioBn: `day-bn-${i}`,
}));

export type Story = {
  key: string;
  titleBn: string;
  titleEn: string;
  lines: string[];
  audio: string;
  img?: string;
};

export const RHYMES: Story[] = [
  {
    key: "rhy-bn-1",
    titleBn: "আয় আয় চাঁদ মামা",
    titleEn: "Come, Uncle Moon",
    audio: "rhy-bn-1",
    img: "moon",
    lines: [
      "আয় আয় চাঁদ মামা, টিপ দিয়ে যা।",
      "চাঁদের কপালে চাঁদ, টিপ দিয়ে যা।",
      "ধান ভানলে কুঁড়ো দেব, মাছ কাটলে মুড়ো দেব,",
      "কালো গাইয়ের দুধ দেব, দুধ খাবার বাটি দেব।",
      "চাঁদের কপালে চাঁদ, টিপ দিয়ে যা।",
    ],
  },
  {
    key: "rhy-bn-2",
    titleBn: "খোকা ঘুমালো",
    titleEn: "Khoka Sleeps",
    audio: "rhy-bn-2",
    lines: [
      "খোকা ঘুমালো, পাড়া জুড়ালো,",
      "বর্গী এলো দেশে।",
      "বুলবুলিতে ধান খেয়েছে,",
      "খাজনা দেব কিসে?",
    ],
  },
  {
    key: "rhy-bn-3",
    titleBn: "আতা গাছে তোতা পাখি",
    titleEn: "The Parrot in the Custard-Apple Tree",
    audio: "rhy-bn-3",
    img: "parrot",
    lines: [
      "আতা গাছে তোতা পাখি,",
      "ডালিম গাছে মৌ।",
      "এত ডাকি তবু কথা,",
      "কও না কেন বউ?",
    ],
  },
  {
    key: "rhy-bn-4",
    titleBn: "হাট্টিমা টিম টিম",
    titleEn: "Hattima Tim Tim",
    audio: "rhy-bn-4",
    img: "egg",
    lines: [
      "হাট্টিমা টিম টিম,",
      "তারা মাঠে পাড়ে ডিম।",
      "তাদের খাড়া দুটো শিং,",
      "তারা হাট্টিমা টিম টিম।",
    ],
  },
  {
    key: "rhy-en-1",
    titleBn: "ঝিকমিক তারা",
    titleEn: "Twinkle Twinkle Little Star",
    audio: "rhy-en-1",
    img: "star",
    lines: [
      "Twinkle, twinkle, little star,",
      "How I wonder what you are.",
      "Up above the world so high,",
      "Like a diamond in the sky.",
      "Twinkle, twinkle, little star,",
      "How I wonder what you are.",
    ],
  },
  {
    key: "rhy-en-2",
    titleBn: "কালো ভেড়া",
    titleEn: "Baa Baa Black Sheep",
    audio: "rhy-en-2",
    lines: [
      "Baa, baa, black sheep, have you any wool?",
      "Yes sir, yes sir, three bags full.",
      "One for the master, one for the dame,",
      "One for the little boy who lives down the lane.",
    ],
  },
];

export const STORIES: Story[] = [
  {
    key: "sto-bn-1",
    titleBn: "তৃষ্ণার্ত কাক",
    titleEn: "The Thirsty Crow",
    audio: "sto-bn-1",
    img: "crow",
    lines: [
      "এক ছিল তৃষ্ণার্ত কাক। গরমের দিনে কাকটা খুব তৃষ্ণা পেল।",
      "সে উড়ে উড়ে জল খুঁজতে লাগল। হঠাৎ সে একটা কলসি দেখতে পেল।",
      "কিন্তু কলসিতে জল ছিল খুব কম, কাকের ঠোঁট পৌঁছাল না।",
      "কাকটা ভাবল, তারপর একটা একটা করে পাথর কলসিতে ফেলতে লাগল।",
      "জল উপরে উঠে এলো। কাক জল খেয়ে খুশি মনে উড়ে গেল।",
      "বুদ্ধি থাকলে উপায় হয়।",
    ],
  },
  {
    key: "sto-en-1",
    titleBn: "তৃষ্ণার্ত কাক (English)",
    titleEn: "The Thirsty Crow",
    audio: "sto-en-1",
    img: "crow",
    lines: [
      "There was a thirsty crow. On a hot day, the crow was very thirsty.",
      "He flew here and there looking for water. Suddenly, he saw a pitcher.",
      "But there was very little water in it, and his beak could not reach it.",
      "The crow thought hard. Then he dropped small stones into the pitcher, one by one.",
      "The water came up. The crow drank the water and flew away happily.",
    ],
  },
  {
    key: "sto-bn-2",
    titleBn: "ছোট্ট পাখি টুনটুনি",
    titleEn: "Tuntuni the Little Bird",
    audio: "sto-bn-2",
    img: "bird",
    lines: [
      "এক ছিল ছোট্ট পাখি টুনটুনি। টুনটুনি উড়তে ভয় পেত।",
      "মা পাখি বলল, ভয় পেও না, আমি আছি তো।",
      "একদিন টুনটুনি সাহস করে ডানা মেলল। প্রথমে একটু পড়ে গেল, তারপর আবার চেষ্টা করল।",
      "ধীরে ধীরে টুনটুনি আকাশে উড়তে শিখে গেল।",
      "চেষ্টা করলেই সফল হওয়া যায়।",
    ],
  },
];

// The toddler's first words: big picture + the word said twice, slowly.
// He already says মা and বাবা; the rest are the words he is learning next.
const sonData: [string, string][] = [
  ["মা", "mother"], ["বাবা", "father"], ["জল", "water"], ["দুধ", "milk"],
  ["ভাত", "rice"], ["কলা", "banana"], ["আপেল", "apple"], ["বল", "ball"],
  ["বিড়াল", "cat"], ["কুকুর", "dog"], ["পাখি", "bird"], ["মাছ", "fish"],
  ["গাড়ি", "car"], ["বই", "book"], ["হাতি", "elephant"], ["গরু", "cow"],
  ["ঘোড়া", "horse"], ["হাঁস", "duck"], ["ফুল", "flower"], ["চাঁদ", "moon"],
  ["তারা", "star"], ["নৌকা", "boat"], ["ডিম", "egg"], ["আম", "mango"],
  ["খাবার", "food"],
];

export const SON_WORDS: Item[] = sonData.map(([bn, img], i) => ({
  key: `word-${String(i + 1).padStart(2, "0")}`,
  bn,
  img,
  audioBn: `word-${String(i + 1).padStart(2, "0")}`,
}));

export const CARD_TINTS = [
  "#FFE3D3", "#D9F2EE", "#FFF0C2", "#E4DEFA", "#DFF3DC", "#FFDCE8",
  "#D8ECFF", "#FFE9C9",
];
