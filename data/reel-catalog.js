// Each row is an authored sample, with an illustrative starting price in SEK per person.
// Columns: stable ID, illustration, place, title, activity, days, price.
(() => {
  const regions = {
    harbour: "Norway", trail: "Norway", midnight: "Norway",
    are: "Sweden", byron: "Australia", annapurna: "Nepal",
    "costa-brava": "Spain", beirut: "Lebanon", ibiza: "Spain",
    kyoto: "Japan", medina: "Morocco", cyclades: "Greece"
  };
  const films = new Set(["harbour", "trail", "midnight"]);
  const extraScenes = new Set(["kyoto", "medina", "cyclades"]);
  const cutaways = {
    are: "are-2", "are-1": "are-2", "are-2": "are-1",
    byron: "byron-1", "byron-1": "byron-2", "byron-2": "byron-1",
    annapurna: "annapurna-2", "annapurna-1": "annapurna-2", "annapurna-2": "annapurna-1",
    "costa-brava": "costa-brava-1", "costa-brava-1": "costa-brava-2", "costa-brava-2": "costa-brava-1",
    beirut: "beirut-1", "beirut-1": "beirut-2", "beirut-2": "beirut-1",
    ibiza: "ibiza-2", "ibiza-1": "ibiza-2", "ibiza-2": "ibiza-1"
  };
  const rows = [
    ["harbour", "harbour", "Lofoten", "Cabins on the harbour", "Cabin stays", 3, 3900],
    ["byron-first-wave", "byron-1", "Byron Bay", "Your first wave at dawn", "Surfing", 3, 3200],
    ["beirut-mezze", "beirut-1", "Beirut", "A table full of mezze", "Food & wine", 3, 2900],
    ["are-first-tracks", "are-1", "Åre", "First tracks above the village", "Skiing", 4, 4200],
    ["kyoto-lanterns", "kyoto", "Higashiyama", "Kyoto by lantern light", "City walks", 3, 4100],
    ["annapurna-bridges", "annapurna-1", "Annapurna foothills", "Cross the valley on foot", "Hiking", 5, 4900],
    ["costa-snorkel", "costa-brava-1", "Costa Brava", "Snorkel a pine-fringed cove", "Beach days", 3, 3100],
    ["marrakech-spices", "medina", "Marrakech", "Shop the souk for supper", "Food & wine", 3, 3300],
    ["ibiza-open-air", "ibiza-2", "Ibiza", "Meet me at the open-air set", "Nightlife", 3, 4400],
    ["paros-fishing-boats", "cyclades", "Paros", "Wake up beside the fishing boats", "Island stays", 4, 3900],

    ["annapurna-teahouses", "annapurna-2", "Ghandruk", "Tea on a mountain terrace", "Village stays", 4, 4200],
    ["trail", "trail", "Lofoten", "Hike the fjord ridges", "Hiking", 4, 4500],
    ["calella-waterfront", "costa-brava-2", "Calella de Palafrugell", "A room above the boats", "Coastal stays", 3, 3500],
    ["kyoto-matcha", "kyoto", "Kyoto", "Whisk your first bowl of matcha", "Food & wine", 3, 3700],
    ["ibiza-stone-steps", "ibiza-1", "Dalt Vila", "The old town before breakfast", "City walks", 2, 2700],
    ["are-fika", "are-2", "Åre", "Fika after the last lift", "Cabin stays", 3, 3400],
    ["marrakech-tiles", "medina", "Marrakech", "Follow the zellij tiles", "Art & craft", 3, 3400],
    ["beirut-corniche", "beirut-2", "Raouché", "Sunset along the Corniche", "Coastal walks", 2, 2400],
    ["naxos-meze", "cyclades", "Naxos", "Meze on the harbour steps", "Food & wine", 3, 3200],
    ["cape-byron-walk", "byron-2", "Cape Byron", "The lighthouse at first light", "Coastal walks", 3, 2800],

    ["midnight", "midnight", "Lofoten", "Chase the midnight sun", "Summer nights", 2, 2600],
    ["duved-turns", "are-1", "Duved", "Find your ski legs in Duved", "Skiing", 3, 3500],
    ["marrakech-bread", "medina", "Marrakech", "Bread from the neighbourhood oven", "Baking", 2, 2300],
    ["byron-longboards", "byron", "The Pass", "Longboards at The Pass", "Surfing", 4, 4100],
    ["sifnos-pottery", "cyclades", "Sifnos", "Clay cups and an island kiln", "Art & craft", 4, 4100],
    ["kyoto-market", "kyoto", "Central Kyoto", "Taste your way through Nishiki", "Markets", 2, 2800],
    ["beirut-live-set", "beirut", "Mar Mikhaël", "Stay for the encore", "Live music", 3, 3300],
    ["costa-coastal-path", "costa-brava", "Llafranc", "Take the Camí de Ronda", "Hiking", 4, 3700],
    ["annapurna-gurung", "annapurna", "Ghandruk", "Stone lanes in Ghandruk", "Village stays", 4, 4300],
    ["ibiza-balearic", "ibiza", "Ibiza Town", "A night of Balearic records", "Nightlife", 3, 3900],

    ["kyoto-woodblock", "kyoto", "Kyoto", "Ink your own woodblock print", "Art & craft", 3, 4200],
    ["ibiza-harbour", "ibiza-1", "La Marina", "Wander down to the marina", "City walks", 2, 2500],
    ["are-bjork", "are", "Åre Björnen", "Ski the sheltered forest runs", "Skiing", 4, 4600],
    ["byron-picnic", "byron-2", "Wategos Beach", "Pack a picnic for Wategos", "Beach days", 2, 2200],
    ["beirut-manoushe", "beirut-1", "Beirut", "Morning man’oushe from the oven", "Baking", 2, 2300],
    ["naxos-old-town", "cyclades", "Naxos Town", "Climb the lanes of the Kastro", "City walks", 3, 3600],
    ["annapurna-sunrise", "annapurna", "Ghorepani", "Dawn on the Poon Hill trail", "Hiking", 5, 5300],
    ["lofoten-sketch", "harbour", "Henningsvær", "Sketch the fishermen’s cabins", "Art & craft", 3, 3800],
    ["costa-boats", "costa-brava-2", "Port de la Selva", "Photograph the harbour at dawn", "Photography", 3, 3400],
    ["marrakech-riads", "medina", "Marrakech", "A riad with a quiet courtyard", "City stays", 3, 3600],

    ["costa-cap-roig", "costa-brava", "Calella de Palafrugell", "Garden paths above the sea", "Gardens", 3, 3100],
    ["fez-potters", "medina", "Fez", "Watch a potter at the wheel", "Art & craft", 3, 3500],
    ["beirut-fairouz", "beirut", "Hamra, Beirut", "Dig through Lebanese vinyl", "Music", 3, 2800],
    ["kyoto-pickles", "kyoto", "Kyoto", "A kitchen table full of pickles", "Cooking", 2, 2900],
    ["lofoten-kayak", "harbour", "Svolvær", "Paddle the harbour with a guide", "Kayaking", 3, 4700],
    ["annapurna-dal-bhat", "annapurna-2", "Annapurna foothills", "Cook dal bhat at a teahouse", "Cooking", 4, 4400],
    ["byron-wax", "byron-1", "Byron Bay", "Wax a board and catch whitewater", "Beginner surf", 2, 2500],
    ["ibiza-wall-walk", "ibiza-1", "Dalt Vila", "Follow the old city walls", "History", 3, 3100],
    ["paros-swim", "cyclades", "Parikia", "A swim before the first ferry", "Beach days", 2, 2600],
    ["are-cross-country", "are", "Åre Björnen", "Glide along the Nordic tracks", "Cross-country skiing", 3, 3700],

    ["sifnos-cooking", "cyclades", "Sifnos", "Slow-cooked chickpeas on Sunday", "Food & wine", 3, 3300],
    ["byron-rainforest", "byron-2", "Cape Byron", "From subtropical forest to sea", "Nature walks", 3, 2950],
    ["lofoten-ramberg", "midnight", "Ramberg", "An evening on the Arctic beach", "Beach days", 3, 3900],
    ["costa-market", "costa-brava-2", "Palamós", "The fish market and a seafood supper", "Food & wine", 3, 3500],
    ["beirut-raouche", "beirut-2", "Raouché", "Sketch the Pigeon Rocks", "Art & craft", 2, 2400],
    ["are-cabin-supper", "are-2", "Duved", "A ski-in cabin supper club", "Food & wine", 4, 4800],
    ["kyoto-gion", "kyoto", "Gion", "Walk the willow-lined Shirakawa", "Photography", 3, 3800],
    ["fez-medina", "medina", "Fez", "A guided walk through Fes el-Bali", "History", 3, 3200],
    ["ibiza-soundcheck", "ibiza-2", "Ibiza", "From soundcheck to the last track", "Live music", 3, 4800],
    ["annapurna-terraces", "annapurna", "Landruk", "Hike past terraced fields", "Hiking", 5, 4650],

    ["beirut-supper", "beirut-1", "Gemmayzeh", "A long Friday dinner in Beirut", "Food & wine", 3, 3200],
    ["are-snowshoe", "are", "Åre", "Snowshoe through the birch trees", "Winter walks", 3, 3800],
    ["kyoto-sweets", "kyoto", "Kyoto", "Shape the season into wagashi", "Cooking", 3, 3950],
    ["costa-begur", "costa-brava-1", "Begur", "A swim below the cliffs", "Snorkelling", 3, 3300],
    ["ibiza-bougainvillea", "ibiza-1", "Ibiza Town", "Sketch the bougainvillea lanes", "Art & craft", 3, 3000],
    ["byron-surf-photo", "byron", "Byron Bay", "Shoot the surf from the shore", "Photography", 3, 3500],
    ["lofoten-fish", "harbour", "Kabelvåg", "Make fish soup by the harbour", "Cooking", 3, 4100],
    ["annapurna-bridge-photo", "annapurna-1", "Annapurna foothills", "Photograph the suspension bridges", "Photography", 5, 5100],
    ["marrakech-dyes", "medina", "Marrakech", "Wool, looms and the dyers’ souk", "Art & craft", 3, 3400],
    ["paros-harbour-hop", "cyclades", "Paros & Antiparos", "Take the little island ferry", "Island hopping", 4, 4400],

    ["ibiza-records", "ibiza-2", "Ibiza Town", "Crate-dig for a sunset playlist", "Music", 3, 3250],
    ["annapurna-ghandruk", "annapurna-2", "Ghandruk", "Two nights with a mountain view", "Slow travel", 5, 4800],
    ["naxos-cooking", "cyclades", "Naxos", "Cook an island lunch together", "Cooking", 4, 4000],
    ["byron-julian-rocks", "byron-2", "Byron Bay", "A guided snorkel at Julian Rocks", "Snorkelling", 3, 4300],
    ["costa-sails", "costa-brava-2", "L’Escala", "Sail out from L’Escala", "Sailing", 3, 4100],
    ["kyoto-ramen", "kyoto", "Kyoto", "Pull up a stool for Kyoto ramen", "Food & wine", 2, 2800],
    ["lofoten-sunlight", "midnight", "Gimsøya", "Golden hour that lasts for hours", "Photography", 3, 4200],
    ["beirut-slow-morning", "beirut-2", "Beirut", "Coffee and a seafront stroll", "Slow travel", 2, 2150],
    ["fez-weaving", "medina", "Fez", "Meet the weavers of the medina", "Art & craft", 3, 3650],
    ["are-friends", "are-1", "Åre", "Split into ski groups, meet for lunch", "Group skiing", 4, 4600],

    ["marrakech-tagine", "medina", "Marrakech", "A tagine class in the medina", "Cooking", 3, 3400],
    ["costa-tossa", "costa-brava", "Tossa de Mar", "Walk the walls above the beach", "History", 3, 3200],
    ["are-waffles", "are-2", "Åre", "Ski to a waffle stop", "Cross-country skiing", 3, 3600],
    ["byron-dusk", "byron-1", "Belongil Beach", "Trade surf stories at sundown", "Beach days", 3, 3050],
    ["ibiza-sunset", "ibiza", "Sant Antoni", "Watch the sun go down to a DJ set", "Nightlife", 3, 3600],
    ["kyoto-ceramics", "kyoto", "Higashiyama", "Browse the Kiyomizu pottery lanes", "Art & craft", 3, 3900],
    ["annapurna-ridges", "annapurna", "Dhampus", "A first Himalayan ridge walk", "Hiking", 4, 3900],
    ["beirut-fattoush", "beirut-1", "Beirut", "Make fattoush for the whole table", "Cooking", 3, 3000],
    ["lofoten-gallery", "harbour", "Henningsvær", "From a fishing pier to a gallery", "Art & craft", 3, 3900],
    ["syros-waterfront", "cyclades", "Syros", "A waterfront evening in Ermoupoli", "Island stays", 3, 3400],

    ["byron-surf-breaks", "byron", "Byron Bay", "Read the breaks with a surf coach", "Surfing", 4, 4400],
    ["beirut-neighbourhoods", "beirut", "Mar Mikhaël", "A neighbourhood photo walk", "Photography", 2, 2600],
    ["paros-sea-kayak", "cyclades", "Paros", "Paddle between Aegean coves", "Kayaking", 4, 4600],
    ["fez-courtyards", "medina", "Fez", "Find the courtyards behind the doors", "Architecture", 3, 3250],
    ["costa-empuries", "costa-brava", "Empúries", "From ancient stones to a sea swim", "History", 3, 3350],
    ["annapurna-sketchbook", "annapurna-2", "Annapurna foothills", "Keep a teahouse sketchbook", "Art & craft", 5, 4750],
    ["are-village", "are-2", "Åre", "A slow day in the ski village", "Slow travel", 3, 3300],
    ["kyoto-machiya", "kyoto", "Kyoto", "Stay in a wooden machiya", "City stays", 4, 5600],
    ["ibiza-ferry", "ibiza-1", "Ibiza Town", "Across to Formentera for the day", "Island hopping", 4, 4500],
    ["lofoten-ridge-photo", "trail", "Vestvågøy", "Take a camera onto the ridgeline", "Photography", 4, 4350],

    ["kyoto-philosophers-path", "kyoto", "Northern Higashiyama", "Walk beside the canal at dawn", "Nature walks", 3, 3600],
    ["annapurna-village-kitchen", "annapurna-2", "Landruk", "Learn to fold momos in the hills", "Cooking", 4, 4300],
    ["are-ski-week", "are-1", "Duved", "A week of turns with the same crew", "Skiing", 6, 7100],
    ["beirut-kaak", "beirut-2", "Beirut", "Sesame ka’ak by the sea", "Street food", 2, 2350],
    ["paros-village", "cyclades", "Naoussa", "Spend the morning in Naoussa", "Village stays", 3, 3500],
    ["marrakech-hammam", "medina", "Marrakech", "End a market day at the hammam", "Slow travel", 3, 3700],
    ["byron-whales", "byron-2", "Cape Byron", "Watch the winter whale migration", "Wildlife", 3, 3300],
    ["costa-anchovies", "costa-brava-2", "L’Escala", "Anchovies and bread by the port", "Local food", 2, 2450],
    ["lofoten-slow-ferry", "harbour", "Reinefjorden", "See the fjord from the ferry", "Fjord stays", 3, 4100],
    ["ibiza-dance", "ibiza-2", "Ibiza", "A dance-floor reunion with friends", "Nightlife", 4, 5250],

    ["costa-kayak", "costa-brava-1", "Tamariu", "Paddle to the next cove", "Kayaking", 3, 3600],
    ["kyoto-calligraphy", "kyoto", "Kyoto", "Try a brush and an inkstone", "Art & craft", 3, 3700],
    ["byron-tide-pools", "byron-2", "Wategos Beach", "A low-tide walk along the rocks", "Nature walks", 2, 2250],
    ["fez-supper", "medina", "Fez", "Share a pastilla at a riad table", "Local food", 3, 3300],
    ["ibiza-eivissa", "ibiza-1", "Dalt Vila", "Look out over Eivissa at dusk", "Photography", 2, 2600],
    ["lofoten-coast-camp", "midnight", "Vestvågøy", "A late picnic under the Arctic sky", "Summer nights", 3, 3500],
    ["are-ski-train", "are", "Åre", "Arrive by rail, leave on skis", "Skiing", 4, 4350],
    ["naxos-sunset", "cyclades", "Naxos Town", "Catch the last light by the port", "Photography", 2, 2750],
    ["annapurna-multi-village", "annapurna-1", "Annapurna foothills", "Three villages, one pack", "Trekking", 6, 5900],
    ["beirut-terrace-jazz", "beirut", "Beirut", "An acoustic set above the city", "Live music", 3, 3200]
  ];

  window.wilderReelCatalog = rows.map(([id, illustration, place, title, category, days, price]) => {
    const art = illustration.replace(/-[12]$/, "");
    const secondScene = cutaways[illustration];
    let poster = "img/trips/" + art + ".webp";
    if (films.has(art)) poster = "img/reels/" + art + ".webp";
    else if (art !== illustration || extraScenes.has(art)) poster = "img/reels/scenes/" + illustration + ".webp";
    return {id, title, place, country: regions[art], days, price, category, art, poster,
      cutaway: secondScene ? "img/reels/scenes/" + secondScene + ".webp" : null,
      clip: films.has(id) ? "img/reels/" + id + ".mp4" : null};
  });
})();
