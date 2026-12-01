// Each row is an authored sample, with an illustrative starting price in SEK per person.
// Columns: stable ID, illustration, place, title, punchline, activity, days, price.
(() => {
  const regions = {
    harbour: "Norway", trail: "Norway", midnight: "Norway",
    are: "Sweden", byron: "Australia", annapurna: "Nepal",
    "costa-brava": "Spain", beirut: "Lebanon", ibiza: "Spain",
    kyoto: "Japan", medina: "Morocco", cyclades: "Greece"
  };
  const islandArt = new Set(["harbour", "trail", "midnight"]);
  const films = {
    harbour: "harbour", trail: "trail", midnight: "midnight",
    "beirut-manoushe": "culture/beirut-breakfast",
    "costa-tomato-bread": "culture/catalan-tomato",
    "kyoto-matcha": "culture/kyoto-matcha",
    "are-park-flip": "sports/are-flip",
    "byron-point-ride": "sports/byron-surf"
  };
  const extraScenes = new Set(["kyoto", "medina", "cyclades"]);
  const cutaways = {
    are: "are-2", "are-1": "are-2", "are-2": "are-1",
    byron: "byron-1", "byron-1": "byron-2", "byron-2": "byron-1",
    annapurna: "annapurna-2", "annapurna-1": "annapurna-2", "annapurna-2": "annapurna-1",
    "costa-brava": "costa-brava-1", "costa-brava-1": "costa-brava-2", "costa-brava-2": "costa-brava-1",
    beirut: "beirut-1", "beirut-1": "beirut-2", "beirut-2": "beirut-1",
    ibiza: "ibiza-2", "ibiza-1": "ibiza-2", "ibiza-2": "ibiza-1"
  };
  const localGuides = {
    "are-park-flip": {
      framing: "center",
      tip: "Watch the freestyle skiers at the jumps in Åre’s Bräcke snow park.",
      source: "https://www.skistar.com/en/ski-destinations/are/winter-in-are/snow-park/"
    },
    "byron-point-ride": {
      framing: "center",
      tip: "Watch from The Pass as experienced surfers ride Byron’s long, peeling right-hand wave.",
      source: "https://www.visitnsw.com/uk/articles/best-surf-spots-in-nsw"
    },
    "beirut-manoushe": {
      framing: "center bottom",
      tip: "Stop at a neighbourhood bakery for za’atar flatbread and a cold orange Bonjus.",
      source: "https://ich.unesco.org/en/RL/al-man-ouche-an-emblematic-culinary-practice-in-lebanon-02000"
    },
    "costa-tomato-bread": {
      framing: "center bottom",
      tip: "For pa amb tomàquet, rub ripe tomato onto toasted bread, then drizzle it with olive oil.",
      source: "https://www.meet.barcelona/en/visit-and-love-it/food-and-drink/catalan-cooking"
    },
    "kyoto-matcha": {
      framing: "center 48%",
      tip: "Sit down for tea in Kyoto and watch the host work a bamboo whisk through the matcha.",
      source: "https://www.japan.travel/en/experiences-in-japan/1451/"
    },
    "harbour": {
      tip: "Stay in a rorbu by the water. Fishermen once rowed right up to these Lofoten cabins.",
      source: "https://www.svinoya.no/en/rorbu-in-lofoten/"
    },
    "are-fika": {
      tip: "Pause for fika after skiing. Coffee, a cinnamon bun with pearl sugar, and time for a chat.",
      source: "https://visitsweden.com/what-to-do/food-drink/swedish-kitchen/all-about-swedish-fika/"
    },
    "annapurna-village-kitchen": {
      tip: "Try folding momo with a cook, then taste the steamed dumplings with tomato dipping sauce.",
      source: "https://trade.ntb.gov.np/wp-content/uploads/2018/05/Experience_Nepal_Globalizing_Nepalese_Heritage_Cuisine_Recipe_Book.pdf#page=27"
    },
    "cape-byron-walk": {
      tip: "Follow the Walgun Cape Byron track through rainforest and along the cliffs to the lighthouse.",
      source: "https://www.nationalparks.nsw.gov.au/things-to-do/walking-tracks/walgun-cape-byron-walking-track"
    },
    "sifnos-cooking": {
      tip: "Try revithada on Sunday in Sifnos. The chickpeas cook overnight in a covered clay pot.",
      source: "https://sifnos.gr/en/gastronomy/"
    },
    "medina-tea-pour": {
      tip: "Take a tea break in Fez. A Moroccan pot brings green tea, fresh mint and sugar together.",
      source: "https://visitmorocco.com/en/blog/time-moroccan-tea"
    }
  };
  const rows = [
    ["beirut-manoushe", "beirut-1", "Beirut", "Hot man’ouché, cold Bonjus", "I squeezed the carton to get the straw in. My shirt got the first sip.", "Baking", 2, 2300],
    ["byron-point-ride", "byron", "The Pass, Byron Bay", "The long way down a wave", "We both rode it to shore. Lea stood up. I hugged the board.", "Surf watching", 3, 3200],
    ["costa-tomato-bread", "costa-brava-2", "Costa Brava", "Pass the tomato", "One slice to demonstrate. Three more for quality control.", "Food & wine", 2, 2700],
    ["are-park-flip", "are-1", "Åre", "Åre has a flip side", "Lea stuck the backflip. I filmed six seconds of my left glove.", "Freestyle skiing", 4, 4200],
    ["kyoto-matcha", "kyoto", "Kyoto", "Whisk your own matcha", "Great foam. Some of it even landed in the bowl.", "Food & wine", 3, 3700],
    ["annapurna-bridges", "annapurna-1", "Annapurna foothills", "Cross the suspension bridge", "My step counter thinks I danced. That was the bridge.", "Hiking", 5, 4900],
    ["ibiza-stone-steps", "ibiza-1", "Dalt Vila", "Tapas, then the old town", "Funny how the mate who said “walk it off” is still at the bar.", "City walks", 2, 2700],
    ["harbour", "harbour", "Lofoten", "Sleep in an old fishing cabin", "The gull outside our window has no snooze button.", "Cabin stays", 3, 3900],
    ["medina-tea-pour", "medina", "Fez", "Pour mint tea from a height", "Our host hit the glass from a foot up. I missed from an inch.", "Tea tasting", 3, 3100],
    ["naxos-cheese-board", "cyclades", "Naxos", "How mature is the cheese?", "Took months to age. Took us about four seconds.", "Food tastings", 3, 3250],

    ["beirut-mezze", "beirut-1", "Beirut", "Mezze for four. Table for eight.", "Our waiter pulled up a second table. For the plates.", "Food & wine", 3, 2900],
    ["kyoto-lanterns", "kyoto", "Higashiyama", "One lantern, 46 photos", "Can’t delete any. What if that lantern wants a headshot?", "City walks", 3, 4100],
    ["costa-snorkel", "costa-brava-1", "Costa Brava", "Snorkel a quiet cove", "Put my fins on too early. Penguin-walked half the beach.", "Beach days", 3, 3100],
    ["marrakech-spices", "medina", "Marrakech", "Buy spices for supper", "Now taking bets on which unlabelled bag is cinnamon.", "Food & wine", 3, 3300],
    ["are-ski-boots", "are-1", "Åre", "The ski boot catwalk", "Finally, a whole village that walks like a penguin.", "Skiing", 3, 3800],
    ["ibiza-open-air", "ibiza-2", "Ibiza", "Dance under the stars", "Our meeting point was “by the tall guy”. He danced away.", "Nightlife", 3, 4400],
    ["paros-fishing-boats", "cyclades", "Paros", "Wake up by the fishing boats", "The crew had already been to work and back. I’d found one sock.", "Island stays", 4, 3900],
    ["annapurna-teahouses", "annapurna-2", "Ghandruk", "Tea on a mountain terrace", "“Look at those peaks!” First sip fogged up my glasses.", "Village stays", 4, 4200],
    ["trail", "trail", "Lofoten", "Hike the fjord ridges", "I stop for the views. My calves have their own reasons.", "Hiking", 4, 4500],
    ["beirut-last-falafel", "beirut-1", "Beirut", "Who gets the last falafel?", "Four polite people. One falafel. Nobody has blinked.", "Street food", 2, 2500],

    ["are-first-tracks", "are-1", "Åre", "Who made those ski tracks?", "Those neat turns are Ana’s. The snow angel is mine.", "Skiing", 4, 4200],
    ["calella-waterfront", "costa-brava-2", "Calella de Palafrugell", "Pyjamas above the harbour", "The boats were back with the morning catch. I’d just put the kettle on.", "Coastal stays", 3, 3500],
    ["are-fika", "are-2", "Åre", "One cinnamon bun, four forks", "We split it four ways. Then ordered three more.", "Cabin stays", 3, 3400],
    ["byron-first-wave", "byron-1", "Byron Bay", "My two-second surf career", "Stood up. Waved to my mate. Immediately became a snorkeller.", "Surfing", 3, 3200],
    ["kyoto-paper-cranes", "kyoto", "Kyoto", "My first origami crane", "Mine’s sitting down. With its wings in. It’s had a long day.", "Paper craft", 3, 3650],
    ["marrakech-tiles", "medina", "Marrakech", "Follow the zellij tiles", "My camera roll looks like I’m renovating a bathroom.", "Art & craft", 3, 3400],
    ["beirut-corniche", "beirut-2", "Raouché", "Walk the Corniche at sunset", "You want my photo? Oh. You mean the rocks behind me.", "Coastal walks", 2, 2400],
    ["naxos-meze", "cyclades", "Naxos", "Share meze by the harbour", "Three forks collided over the last fried potato.", "Food & wine", 3, 3200],
    ["cape-byron-walk", "byron-2", "Cape Byron", "Beat the alarm to Cape Byron", "Made it to the lighthouse. My phone still had bedtime mode on.", "Coastal walks", 3, 2800],
    ["cyclades-postcards", "cyclades", "Paros", "Postcards from the harbour", "Wish you were here. Mostly because you know our postcode.", "Island stays", 2, 2450],
    ["midnight", "midnight", "Lofoten", "Dinner before dark? In Lofoten?", "We agreed to eat when the sun went down. Someone order a pizza.", "Summer nights", 2, 2600],
    ["duved-turns", "are-1", "Duved", "Practise ski turns in Duved", "My left turns are excellent. Getting back is the issue.", "Skiing", 3, 3500],

    ["marrakech-bread", "medina", "Marrakech", "Collect bread from the oven", "It was a whole loaf when we started walking home.", "Baking", 2, 2300],
    ["byron-longboards", "byron", "The Pass", "Longboard at The Pass", "My board caught three waves. I joined it for half of one.", "Surfing", 4, 4100],
    ["sifnos-pottery", "cyclades", "Sifnos", "Throw a clay cup", "It wobbles on the table. I’ve made a rocking mug.", "Art & craft", 4, 4100],
    ["byron-wetsuits", "byron-1", "Byron Bay", "How to exit a wetsuit", "Getting in took ten minutes. Getting out took two friends.", "Surfing", 3, 3200],
    ["kyoto-market", "kyoto", "Central Kyoto", "Graze through Nishiki Market", "We left room for lunch. That was seven stalls ago.", "Markets", 2, 2800],
    ["beirut-live-set", "beirut", "Mar Mikhaël", "Just one more song", "Found a live set in Mar Mikhaël. Texted “leaving now” in three different keys.", "Live music", 3, 3300],
    ["costa-coastal-path", "costa-brava", "Llafranc", "Boots optional at lunch", "Followed the Camí de Ronda to a cove. Our hiking boots got the afternoon off.", "Hiking", 4, 3700],
    ["annapurna-gurung", "annapurna", "Ghandruk", "Walk Ghandruk’s stone lanes", "A goat took the steps two at a time. Show-off.", "Village stays", 4, 4300],
    ["costa-umbrella", "costa-brava", "Llafranc", "Beach umbrella negotiations", "Dad moves it every ten minutes. The sun won’t compromise.", "Beach days", 3, 2950],
    ["ibiza-balearic", "ibiza", "Ibiza Town", "According to my watch, a run", "It was actually two hours dancing to Balearic records. Still counting it.", "Nightlife", 3, 3900],

    ["kyoto-woodblock", "kyoto", "Kyoto", "Make a woodblock print", "Carved my initials. Lovely print, if you own a mirror.", "Art & craft", 3, 4200],
    ["ibiza-harbour", "ibiza-1", "La Marina", "Stroll around the marina", "We named our future yacht. Still saving for the rope.", "City walks", 2, 2500],
    ["annapurna-group-photo", "annapurna-1", "Annapurna foothills", "The uphill group photo", "The timer gives me ten seconds. Uphill, I need a business day.", "Photography", 5, 4600],
    ["are-bjork", "are", "Åre Björnen", "Ski the forest runs", "The trees kept their cool. I snowploughed past saying sorry.", "Skiing", 4, 4600],
    ["byron-picnic", "byron-2", "Wategos Beach", "Picnic at Wategos Beach", "Extra crunch in the sandwich. The beach made it in.", "Beach days", 2, 2200],
    ["naxos-old-town", "cyclades", "Naxos Town", "Explore the Kastro lanes", "That cat has watched us take the same wrong turn twice.", "City walks", 3, 3600],
    ["ibiza-headcount", "ibiza-2", "Ibiza Town", "Dance-floor headcount", "Lost Marc. Found him teaching a stranger our worst move.", "Nightlife", 3, 3650],
    ["annapurna-sunrise", "annapurna", "Ghorepani", "Sunrise at Poon Hill", "I carried a flask of tea all that way. Never been so popular.", "Hiking", 5, 5300],
    ["lofoten-sketch", "harbour", "Henningsvær", "Sketch the fishermen’s cabins", "My cabin leans left. Artistic licence. Also the bench.", "Art & craft", 3, 3800],
    ["costa-boats", "costa-brava-2", "Port de la Selva", "Still life, with fishing boats", "Perfect reflection on the water. Enter one mate with a skipping stone.", "Photography", 3, 3400],

    ["marrakech-riads", "medina", "Marrakech", "Stay in a courtyard riad", "My suitcase wheels announced our late check-in to all floors.", "City stays", 3, 3600],
    ["costa-cap-roig", "costa-brava", "Calella de Palafrugell", "Botany according to Dad", "I know three plants in this garden. Cactus, tree, and Mum has one.", "Gardens", 3, 3100],
    ["fez-potters", "medina", "Fez", "Watch the potter’s wheel", "Five minutes watching him and I’m pricing kilns for my flat.", "Art & craft", 3, 3500],
    ["beirut-fairouz", "beirut", "Hamra, Beirut", "One more Fairouz record", "I own one turntable and apparently two arms’ worth of records.", "Music", 3, 2800],
    ["kyoto-pickles", "kyoto", "Kyoto", "Pickle your own veg", "So a cucumber gets a spa day and comes out with a new name?", "Cooking", 2, 2900],
    ["lofoten-cabin-pancakes", "harbour", "Lofoten", "Cabin pancake physics", "One flip, two breakfasts. Mine and the floor’s.", "Cabin cooking", 3, 3650],
    ["annapurna-dal-bhat", "annapurna-2", "Annapurna foothills", "Cook dal bhat", "My job was to taste the lentils. I took several shifts.", "Cooking", 4, 4400],
    ["lofoten-kayak", "harbour", "Svolvær", "Paddle in sync", "Our guide said left. Turns out that needed a rehearsal.", "Kayaking", 3, 4700],
    ["byron-wax", "byron-1", "Byron Bay", "Wax on, surfer off", "Great grip on the board. If only my feet had met it.", "Beginner surf", 2, 2500],
    ["ibiza-wall-walk", "ibiza-1", "Dalt Vila", "Walk the old walls", "Built to keep invaders out. Still works on my mate in slides.", "History", 3, 3100],

    ["paros-swim", "cyclades", "Parikia", "One last swim in Paros", "“It’s warm once you’re in,” said the friend holding all four towels.", "Beach days", 2, 2600],
    ["ibiza-beach-books", "ibiza", "Ibiza", "The beach book club", "Three chapters in. Same three chapters as last summer.", "Beach days", 3, 3200],
    ["are-cross-country", "are", "Åre Björnen", "Try cross-country skiing", "My skis stayed in the tracks. My elbows went freestyle.", "Cross-country skiing", 3, 3700],
    ["sifnos-cooking", "cyclades", "Sifnos", "Sunday lunch starts Saturday", "The chickpeas booked Saturday night too.", "Food & wine", 3, 3300],
    ["byron-rainforest", "byron-2", "Cape Byron", "Walk through the rainforest", "Told everyone I heard a rare bird. It was my zip.", "Nature walks", 3, 2950],
    ["kyoto-stationery", "kyoto", "Kyoto", "The stationery shop detour", "Bought a notebook to keep track of the notebooks I bought.", "Shopping", 2, 2800],
    ["lofoten-ramberg", "midnight", "Ramberg", "Hit the Arctic beach", "Dress code: bikini bottom, thermal top, second thermal top.", "Beach days", 3, 3900],
    ["costa-market", "costa-brava-2", "Palamós", "Pick a fish for dinner", "Made eye contact with dinner. Ordered prawns instead.", "Food & wine", 3, 3500],
    ["beirut-raouche", "beirut-2", "Raouché", "Pigeon Rocks in pencil", "Raouché has two sea stacks. My sketch has two potatoes.", "Art & craft", 2, 2400],
    ["are-cabin-supper", "are-2", "Duved", "Cook a cabin supper", "Seven cooks. One frying pan. Suddenly I’m on table duty.", "Food & wine", 4, 4800],

    ["byron-towels", "byron", "Byron Bay", "Did anyone pack a towel?", "We have four speakers. Pick a song to dry off to.", "Beach days", 3, 3000],
    ["kyoto-gion", "kyoto", "Gion", "Photograph the willow-lined canal", "Perfect reflection of a willow and one mate taking a selfie.", "Photography", 3, 3800],
    ["fez-medina", "medina", "Fez", "Walk the medina with a guide", "My shortcut got us back to the guide.", "History", 3, 3200],
    ["ibiza-soundcheck", "ibiza-2", "Ibiza", "I know this song", "The whole crowd sang along at soundcheck. The lyrics were “one, two”.", "Live music", 3, 4800],
    ["annapurna-terraces", "annapurna", "Landruk", "Hike the terraced hills", "Stunning views. I’ve admired this particular step for a while.", "Hiking", 5, 4650],
    ["beirut-backgammon", "beirut-1", "Beirut", "Backgammon at the café", "He let me pick my colour. That was my last good move.", "Café stops", 2, 2250],
    ["are-snowshoe", "are", "Åre", "Snowshoe among the birches", "Like walking in slippers, if each slipper was a tennis racket.", "Winter walks", 3, 3800],
    ["beirut-supper", "beirut-1", "Gemmayzeh", "Share a Friday dinner", "Very full. Happy to look at the dessert menu for the table.", "Food & wine", 3, 3200],
    ["kyoto-sweets", "kyoto", "Kyoto", "Wagashi in bloom", "The teacher made a cherry blossom. Mine is technically a plant.", "Cooking", 3, 3950],
    ["costa-begur", "costa-brava-1", "Begur", "Snorkel beneath the cliffs", "Hard to point out a fish when all you can say is ‘blorp’.", "Snorkelling", 3, 3300],

    ["are-sauna-benches", "are-2", "Duved", "The après-ski sauna", "Sat on the top bench. Immediately renegotiated my lease.", "Winter stays", 3, 3950],
    ["ibiza-bougainvillea", "ibiza-1", "Ibiza Town", "Sketch the flower-lined lanes", "Brought 24 pencils. Left the pink one at home.", "Art & craft", 3, 3000],
    ["byron-surf-photo", "byron", "Byron Bay", "Photograph your mate surfing", "Got the whole ride. In focus behind him: one immaculate gull.", "Photography", 3, 3500],
    ["lofoten-fish", "harbour", "Kabelvåg", "Make harbour fish soup", "The recipe serves four. We invited two and bought bigger bowls.", "Cooking", 3, 4100],
    ["annapurna-bridge-photo", "annapurna-1", "Annapurna foothills", "Hold the camera steady-ish", "I got a perfect photo of the bridge. In four slightly different places.", "Photography", 5, 5100],
    ["marrakech-dyes", "medina", "Marrakech", "Browse the dyers’ souk", "Picked the perfect red yarn. I suppose I’ll learn to knit.", "Art & craft", 3, 3400],
    ["paros-harbour-hop", "cyclades", "Paros & Antiparos", "The short ferry to Antiparos", "By the time we’d picked four seats together it was time to get up.", "Island hopping", 4, 4400],
    ["ibiza-records", "ibiza-2", "Ibiza Town", "Sunset on vinyl", "Bought the perfect record for the beach. Who packed a turntable?", "Music", 3, 3250],
    ["annapurna-ghandruk", "annapurna-2", "Ghandruk", "Room with a mountain view", "Two nights in Ghandruk. Know every peak from bed. Still can’t find the light switch.", "Slow travel", 5, 4800],
    ["lofoten-cabin-bunks", "harbour", "Henningsvær", "The cabin bed draft", "Funny how everyone’s back hurts when the top bunk is free.", "Cabin stays", 3, 3900],

    ["naxos-cooking", "cyclades", "Naxos", "Cook an island lunch", "Everyone brought something. I brought a very clean plate back.", "Cooking", 4, 4000],
    ["byron-julian-rocks", "byron-2", "Byron Bay", "Snorkel at Julian Rocks", "A fish looked me dead in the goggles and swam off. Fair.", "Snorkelling", 3, 4300],
    ["costa-sails", "costa-brava-2", "L’Escala", "Who let me steer?", "The sailing instructor was very kind. The GPS drew a pretzel.", "Sailing", 3, 4100],
    ["kyoto-ramen", "kyoto", "Kyoto", "Ramen versus white shirt", "First slurp. One tiny red dot. Now it’s a limited edition.", "Food & wine", 2, 2800],
    ["byron-beach-cricket", "byron-1", "Belongil Beach", "Beach cricket team selection", "Our wicketkeeper is a backpack. Hasn’t missed a practice.", "Beach games", 3, 2900],
    ["lofoten-sunlight", "midnight", "Gimsøya", "Golden hour, still going", "Photographer said “five more minutes”. Didn’t realise he meant per mountain.", "Photography", 3, 4200],
    ["beirut-slow-morning", "beirut-2", "Beirut", "Stroll the seafront with coffee", "Asked for mine to go. Took four sips and found a bench.", "Slow travel", 2, 2150],
    ["fez-weaving", "medina", "Fez", "An afternoon at the loom", "A whole pattern from a few threads. I lose count winding a bobbin.", "Art & craft", 3, 3650],
    ["are-friends", "are-1", "Åre", "Our favourite run? Lunch.", "Three black runs, one green run. Same chips.", "Group skiing", 4, 4600],
    ["medina-rug-shopping", "medina", "Marrakech", "The rug won’t fit", "I know. My question was, could I wear it on the plane?", "Markets", 3, 3350],

    ["costa-tossa", "costa-brava", "Tossa de Mar", "The scenic “shortcut”", "Halfway round Tossa’s walls we spotted our starting point. Hi, hotel.", "History", 3, 3200],
    ["marrakech-tagine", "medina", "Marrakech", "Who’s watching the tagine?", "Four adults staring at a lid. Dinner theatre.", "Cooking", 3, 3400],
    ["are-waffles", "are-2", "Åre", "Skis follow the waffle smell", "“How far?” “I can smell butter.” New personal best.", "Cross-country skiing", 3, 3600],
    ["byron-dusk", "byron-1", "Belongil Beach", "Tell us about that wave", "By sunset it was twice as tall and Ben had stood up.", "Beach days", 3, 3050],
    ["naxos-garlic", "cyclades", "Naxos", "Tzatziki from scratch", "The recipe says one clove. My uncle measures garlic in bulbs.", "Cooking", 3, 3300],
    ["ibiza-sunset", "ibiza", "Sant Antoni", "Sunset with a DJ", "Someone clapped for the sun. Tough act to follow.", "Nightlife", 3, 3600],
    ["kyoto-ceramics", "kyoto", "Higashiyama", "Just browsing the pottery", "I’m wearing tomorrow’s jumper. The bowl gets my bag.", "Art & craft", 3, 3900],
    ["annapurna-ridges", "annapurna", "Dhampus", "Ridge walk with snacks", "You can tell who packed the biscuits. Everyone’s following her.", "Hiking", 4, 3900],
    ["beirut-fattoush", "beirut-1", "Beirut", "Make fattoush for six", "Recipe says crispy pita. Nothing about the chef eating half.", "Cooking", 3, 3000],
    ["annapurna-pack-light", "annapurna-2", "Landruk", "Travelling with one backpack", "My socks got the best view. Hung them out to dry on the balcony.", "Teahouse stays", 4, 4350],

    ["lofoten-gallery", "harbour", "Henningsvær", "From pier to art gallery", "‘Beautiful sculpture.’ ‘That’s where they tie up the boats.’", "Art & craft", 3, 3900],
    ["syros-waterfront", "cyclades", "Syros", "Dessert in Ermoupoli", "I asked for a little scoop. Apparently that got lost in translation.", "Island stays", 3, 3400],
    ["byron-surf-breaks", "byron", "Byron Bay", "Learn to read the waves", "Missed the first chapter. It hit me in the face.", "Surfing", 4, 4400],
    ["beirut-neighbourhoods", "beirut", "Mar Mikhaël", "Mar Mikhaël photo walk", "Mum asked for photos of us. Hope she likes balconies.", "Photography", 2, 2600],
    ["kyoto-picnic", "kyoto", "Kyoto", "Picnic under the cherry trees", "We packed the rice. The cherry tree handled the garnish.", "Spring picnics", 3, 3650],
    ["paros-sea-kayak", "cyclades", "Paros", "Share a sea kayak", "‘Your other left’ sounds different when you’re both paddling.", "Kayaking", 4, 4600],
    ["fez-courtyards", "medina", "Fez", "Knock before you sketch", "Our guide opened one little door. My wide-angle lens suddenly had a job.", "Architecture", 3, 3250],
    ["costa-empuries", "costa-brava", "Empúries", "Ruins and a beach towel", "Spent an hour on ancient history. Dad still calls these his “new” trunks.", "History", 3, 3350],
    ["annapurna-sketchbook", "annapurna-2", "Annapurna foothills", "Sketch at the teahouse", "Tea ring landed on my mountain sketch. It’s a moonrise now.", "Art & craft", 5, 4750],
    ["ibiza-coffee-meet", "ibiza-1", "Ibiza Town", "Coffee after a night out", "Everyone agreed to meet at ten. Nobody actually said a.m.", "Café stops", 3, 3250],

    ["are-village", "are-2", "Åre", "A village day off skis", "The boots came off. My shins would like that in writing.", "Slow travel", 3, 3300],
    ["kyoto-machiya", "kyoto", "Kyoto", "Sleep in a wooden machiya", "Tried sneaking out for a snack. The floor told everyone.", "City stays", 4, 5600],
    ["ibiza-ferry", "ibiza-1", "Ibiza Town", "Top deck to Formentera", "Packed a comb. The ferry designed my hair for free.", "Island hopping", 4, 4500],
    ["lofoten-ridge-photo", "trail", "Vestvågøy", "Photograph the ridgeline", "Perfect light. Perfect ridge. Lens cap.", "Photography", 4, 4350],
    ["beirut-dabke-class", "beirut", "Beirut", "My first dabke lesson", "The line went left. I briefly had a solo career.", "Dancing", 3, 3400],
    ["kyoto-philosophers-path", "kyoto", "Northern Higashiyama", "Walk the Philosopher’s Path", "My big question at dawn was ‘When does the café open?’", "Nature walks", 3, 3600],
    ["annapurna-village-kitchen", "annapurna-2", "Landruk", "Fold your first momo", "Mine looked like a tiny purse. It leaked all its savings.", "Cooking", 4, 4300],
    ["are-ski-week", "are-1", "Duved", "Six days on skis", "By Thursday we could recognise each other by the falls.", "Skiing", 6, 7100],
    ["beirut-kaak", "beirut-2", "Beirut", "Grab ka’ak by the sea", "Bread with a handle. I ate the handle. Design flaw.", "Street food", 2, 2350],
    ["lofoten-pier-lunch", "harbour", "Svolvær", "Lunch on the pier", "Table for two. The gull seems to have booked separately.", "Coastal stays", 3, 3600],

    ["paros-village", "cyclades", "Naoussa", "Morning coffee in Naoussa", "The café cat had the sunny chair. We put our name down.", "Village stays", 3, 3500],
    ["marrakech-hammam", "medina", "Marrakech", "Market day, then a hammam", "Pretty sure that scrub took off a holiday from 2014.", "Slow travel", 3, 3700],
    ["byron-whales", "byron-2", "Cape Byron", "Winter whale watch", "An hour of sea. I sneeze. ‘DID YOU SEE THAT?’", "Wildlife", 3, 3300],
    ["costa-anchovies", "costa-brava-2", "L’Escala", "Anchovies by the port", "‘I don’t like anchovies,’ she said, reaching for my last one.", "Local food", 2, 2450],
    ["are-goggle-tan", "are-1", "Åre Björnen", "The souvenir goggle tan", "Took my goggles off for the group photo. My face kept a copy.", "Skiing", 4, 4250],
    ["lofoten-slow-ferry", "harbour", "Reinefjorden", "Slow ferry through the fjord", "Swapped sides for the best view. Did that eleven times.", "Fjord stays", 3, 4100],
    ["ibiza-dance", "ibiza-2", "Ibiza", "Dance-floor reunion", "Still know the moves. The knees have filed an appeal.", "Nightlife", 4, 5250],
    ["costa-kayak", "costa-brava-1", "Tamariu", "Paddle to the next cove", "Only my right arm knew where we were going. Lovely circle.", "Kayaking", 3, 3600],
    ["kyoto-calligraphy", "kyoto", "Kyoto", "Try brush calligraphy", "One confident stroke. Unfortunately it was on my sleeve.", "Art & craft", 3, 3700],
    ["costa-beach-rackets", "costa-brava", "Tamariu", "The beach tennis rally", "One hit. Then the longest walk of the holiday to get it back.", "Beach games", 3, 3050],

    ["byron-tide-pools", "byron-2", "Wategos Beach", "Go rock-pool spotting", "Watched a very patient crab. Turned out to be a pebble.", "Nature walks", 2, 2250],
    ["fez-supper", "medina", "Fez", "Split a pastilla", "Who had the last slice? Follow the trail of icing sugar.", "Local food", 3, 3300],
    ["ibiza-eivissa", "ibiza-1", "Dalt Vila", "Shoot dusk from Dalt Vila", "The skyline’s sharp. We’re four blurs running for the timer.", "Photography", 2, 2600],
    ["lofoten-coast-camp", "midnight", "Vestvågøy", "Picnic under the midnight sun", "Is this a late dinner or have we eaten tomorrow’s lunch?", "Summer nights", 3, 3500],
    ["cyclades-ropes", "cyclades", "Parikia", "Learn the ropes on deck", "The skipper taught me three knots. My earphones know all of them.", "Sailing", 4, 4050],
    ["are-ski-train", "are", "Åre", "Take the ski train", "First downhill run was my helmet rolling down the aisle.", "Skiing", 4, 4350],
    ["naxos-sunset", "cyclades", "Naxos Town", "Sunset photos at the port", "Kept the one with the gull. It’s in all 38.", "Photography", 2, 2750],
    ["annapurna-multi-village", "annapurna-1", "Annapurna foothills", "Three villages, one backpack", "Day three. Who packed two hardbacks? Ah. Still me.", "Trekking", 6, 5900],
    ["beirut-terrace-jazz", "beirut", "Beirut", "Rooftop jazz in Beirut", "A car horn joined the solo. Pretty sure it was in key.", "Live music", 3, 3200],
    ["annapurna-switchback", "annapurna", "Ghandruk", "Just around the bend", "“Just round the bend” is a very generous unit of distance.", "Trekking", 5, 4600]
  ];

  window.wilderReelCatalog = rows.map(([id, illustration, place, title, joke, category, days, price]) => {
    const art = illustration.replace(/-[12]$/, "");
    const secondScene = cutaways[illustration];
    let poster = "img/trips/" + art + ".webp";
    if (islandArt.has(art)) poster = "img/reels/" + art + ".webp";
    else if (art !== illustration || extraScenes.has(art)) poster = "img/reels/scenes/" + illustration + ".webp";
    const guide = localGuides[id];
    const film = films[id];
    const clip = film ? "img/reels/" + film + ".mp4" : null;
    if (film) poster = "img/reels/" + film + ".webp";
    return {id, title, joke, guide, place, country: regions[art], days, price, category, art, poster,
      cutaway: !clip && secondScene ? "img/reels/scenes/" + secondScene + ".webp" : null,
      clip};
  });
})();
