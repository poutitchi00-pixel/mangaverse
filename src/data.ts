import { Manga } from "./types";

export const CURATED_MANGAS: Manga[] = [
  {
    id: "blade-of-wind",
    title: "Blade of the Wind Dragon",
    originalTitle: "風竜の刃 (Kaze Ryū no Yaiba)",
    author: "Kenji Takahashi",
    artist: "Ryuichi Sato",
    coverUrl: "blade",
    bannerColor: "from-amber-600 to-amber-900",
    synopsis: "In a world torn by clan warfare, a masterless samurai discovers an ancient sword-drawing technique that summons the devastating power of the wind. Betrayed by his lord and hunted by elite ninja clans, he sets out on a path of vengeance across feudal Japan.",
    rating: 4.8,
    status: "Ongoing",
    genres: ["Action", "Martial Arts", "Historical", "Fantasy"],
    releaseYear: 2024,
    popularRank: 1,
    chapters: [
      {
        id: "bow-ch-1",
        title: "The Silent Breeze",
        chapterNumber: 1,
        pages: [
          {
            pageNumber: 1,
            layout: "diagonal-split",
            panels: [
              {
                id: "bow-p1",
                type: "scenery",
                imageDescription: "A lone pagoda stands on top of a misty mountain during sunset. Bamboo trees sway heavily under the violent wind.",
                composition: "wide",
                soundEffect: "ZHHHHHHH",
                dialogue: ["Narrator: Feudal Japan, Year of the Iron Boar...", "The storm approaches, silent and swift."]
              },
              {
                id: "bow-p2",
                type: "action",
                imageDescription: "A group of cloaked assassins with cat-like masks leap through the bamboo trees, unsheathing black swords.",
                composition: "speed-lines",
                soundEffect: "SHINK!",
                dialogue: ["Assassin Leader: He is nearby. Do not let him draw his blade!"]
              }
            ]
          },
          {
            pageNumber: 2,
            layout: "grid-3",
            panels: [
              {
                id: "bow-p3",
                type: "portrait",
                imageDescription: "Close-up of the samurai, Genji. His straw hat casts a deep shadow across his eyes, showing only his calm, determined scar-jaw.",
                composition: "portrait-tall",
                dialogue: ["Genji: ...Ten of you. You are late."]
              },
              {
                id: "bow-p4",
                type: "fight",
                imageDescription: "Genji touches the golden guard of his katana. Speed lines converge heavily on his hand as the wind starts rotating around him.",
                composition: "zoom",
                soundEffect: "WHIRRRR",
              },
              {
                id: "bow-p5",
                type: "climax",
                imageDescription: "An explosive circular slash of wind cuts all bamboo trunks in half. The assassins are thrown back in shock, masks shattering.",
                composition: "explosion",
                soundEffect: "KRA-THOOM!",
                dialogue: ["Assassins: W-What is this pressure?!", "Genji: Kaze no Ryū: First Form!"]
              }
            ]
          },
          {
            pageNumber: 3,
            layout: "diagonal-split",
            panels: [
              {
                id: "bow-p1-3-1",
                type: "action",
                imageDescription: "The Assassin Leader, wounded, reaches into his pocket and smashes a red sphere onto the ground, summoning a giant, dark mist ninja hound.",
                composition: "explosion",
                soundEffect: "POOF!",
                dialogue: ["Assassin Leader: Shadow Hound of Kurogasa, feed on his flesh!"]
              },
              {
                id: "bow-p1-3-2",
                type: "fight",
                imageDescription: "The giant smoky hound, boasting two rows of glowing crimson eyes, lunges at Genji from the air, baring sharp vapor fangs.",
                composition: "speed-lines",
                soundEffect: "ROOOOAR!",
                dialogue: ["Genji: Dark summons... A trick of Cowards."]
              }
            ]
          },
          {
            pageNumber: 4,
            layout: "grid-3",
            panels: [
              {
                id: "bow-p1-4-1",
                type: "portrait",
                imageDescription: "Close-up of Genji closing his eyes, listening to the rushing mountain wind. He takes a deep, controlled breath.",
                composition: "portrait-tall",
                dialogue: ["Genji (thought): To slice the shadow, one does not strike the mist... One must guide the atmosphere."]
              },
              {
                id: "bow-p1-4-2",
                type: "action",
                imageDescription: "Genji shifts his weight, sliding his right foot backward in a circle. Dust and fallen maple leaves swirl around his boots.",
                composition: "zoom",
                soundEffect: "SWSSSH",
              },
              {
                id: "bow-p1-4-3",
                type: "fight",
                imageDescription: "Genji unleashes a vertical upward draw. A massive funnel of razor-sharp wind blades spirals straight up into the clouds.",
                composition: "speed-lines",
                soundEffect: "HAHYYYYY!",
                dialogue: ["Genji: Kaze no Ryū: Second Form—Ascending Gale!"]
              }
            ]
          },
          {
            pageNumber: 5,
            layout: "focus-single",
            panels: [
              {
                id: "bow-p1-5-1",
                type: "climax",
                imageDescription: "The wind funnel completely tears the shadow hound apart, dispersing the black mist into harmless steam. The leader falls on his knees, shivering, as Genji slowly sheathes his katana with a crisp click.",
                composition: "zoom",
                soundEffect: "CHING.",
                dialogue: [
                  "Assassin Leader: Imp... Impossible... The legendary Wind Style...",
                  "Genji: Run. Tell your master that the dragon is awake."
                ]
              }
            ]
          }
        ]
      },
      {
        id: "bow-ch-2",
        title: "The Second Breath",
        chapterNumber: 2,
        pages: [
          {
            pageNumber: 1,
            layout: "focus-single",
            panels: [
              {
                id: "bow-p6",
                type: "scenery",
                imageDescription: "Genji stands among bamboo stumps, wiping blood off his scabbard. Red maple leaves drift slowly around his silhouette.",
                composition: "wide",
                soundEffect: "SHHHWIP",
                dialogue: ["Genji: Their leader escaped. He carries the mark of the Kurogasa clan.", "I must seek the old master of the Mount Kurama."]
              }
            ]
          },
          {
            pageNumber: 2,
            layout: "diagonal-split",
            panels: [
              {
                id: "bow-p2-2-1",
                type: "scenery",
                imageDescription: "A crumbling stone stairway climbing steep cliffs of Mount Kurama. Thick roots wrap around stone lanterns, green moss glowing under morning light.",
                composition: "wide",
                soundEffect: "TREAD... TREAD...",
                dialogue: ["Genji: The mountain air is heavy with spiritual energy.", "No wonder the legendary master chose this spot to hide."]
              },
              {
                id: "bow-p2-2-2",
                type: "action",
                imageDescription: "Suddenly, a giant, intelligent white snow monkey wearing a golden crown leaps down on a heavy oak tree branch, wielding a thick copper staff.",
                composition: "zoom",
                soundEffect: "HOO-HA!",
                dialogue: ["Guard Monkey: Halt! Desecrators and swordsmen are forbidden on the sacred grounds!"]
              }
            ]
          },
          {
            pageNumber: 3,
            layout: "grid-3",
            panels: [
              {
                id: "bow-p2-3-1",
                type: "fight",
                imageDescription: "The white monkey sweeps its metal staff at Genji's shins with blistering speed, cracking the stone steps.",
                composition: "speed-lines",
                soundEffect: "CRACK-WHIP!",
                dialogue: ["Guard Monkey: Test your resolve!"]
              },
              {
                id: "bow-p2-3-2",
                type: "portrait",
                imageDescription: "Genji easily sidesteps the sweep, his hands remaining tucked into his kimono sleeves, showing a tranquil expression.",
                composition: "portrait-tall",
                dialogue: ["Genji: I did not come to spill blood, ancient guardian. I seek Master Takahashi Ryūzan."]
              },
              {
                id: "bow-p2-3-3",
                type: "action",
                imageDescription: "Genji performs a respectful bow, bowing his head deeply. The monkey freezes, staff raised mid-strike, curious.",
                composition: "zoom",
                soundEffect: "SHHH...",
              }
            ]
          },
          {
            pageNumber: 4,
            layout: "focus-single",
            panels: [
              {
                id: "bow-p2-4-1",
                type: "climax",
                imageDescription: "An old man with a long white beard, dressed in simple hemp robes, walks out from a secluded straw-roofed hut. A massive, heavily rusted iron sword is strapped to his back.",
                composition: "wide",
                dialogue: [
                  "Master Ryūzan: Well behaved, Genji. You did not draw your sword. That shows you have learned the true secret of the wind...",
                  "Genji: Master Ryūzan! Your student has returned. The Kurogasa are hunting us.",
                  "Master Ryūzan: Then it is time to complete your final training. Follow me."
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "neo-kyoto",
    title: "Neo-Kyoto Overdrive",
    originalTitle: "ネオ京都オーバードライブ",
    author: "Yuki Tanaka",
    artist: "Kenji Harada",
    coverUrl: "cyberpunk",
    bannerColor: "from-violet-600 to-indigo-900",
    synopsis: "In the year 2088, Kyoto is governed by a mega-computer network where users trade memories on the black market. A cybernetic rogue with a dying neural link and a street-smart hacker hunt a mysterious AI virus that claims to possess the soul of the legendary samurai Shinobi.",
    rating: 4.7,
    status: "Ongoing",
    genres: ["Sci-Fi", "Cyberpunk", "Action"],
    releaseYear: 2025,
    popularRank: 2,
    chapters: [
      {
        id: "nk-ch-1",
        title: "System Reboot",
        chapterNumber: 1,
        pages: [
          {
            pageNumber: 1,
            layout: "action-heavy",
            panels: [
              {
                id: "nk-p1",
                type: "scenery",
                imageDescription: "A breathtaking high-angle view of a futuristic Tokyo-Kyoto hybrid city. Infinite holographic towering geishas dance in neon pink above wet glowing asphalt grids.",
                composition: "wide",
                soundEffect: "HUMMMMMM",
                dialogue: ["Kusanagi (V.O.): They sold our dreams, digitized our memories, and called it paradise."]
              },
              {
                id: "nk-p2",
                type: "portrait",
                imageDescription: "A female hacker with glowing neon wires running down her temples tapping frantically at a holographic interface floating in the dark rain.",
                composition: "portrait-tall",
                soundEffect: "TAP-TAP-CLICK",
                dialogue: ["Lara: Kusanagi, the security grid is flashing red! We have 45 seconds before the defense cyborgs boot up!", "Kusanagi: Keep tapping, Lara. I am already in the vault."]
              }
            ]
          },
          {
            pageNumber: 2,
            layout: "grid-3",
            panels: [
              {
                id: "nk-p3",
                type: "portrait",
                imageDescription: "A cybernetically enhanced samurai with a glowing plasma blade standing in the heavy mainframe hall, steam escaping from his respirator exhaust.",
                composition: "portrait-tall",
                dialogue: ["Kusanagi: The core... it's not a memory file. It's breathing."]
              },
              {
                id: "nk-p4",
                type: "action",
                imageDescription: "A giant monocular defense drone crashes through the ceiling, glass and wire fragments blasting everywhere as its lens glows a lethal orange energy charge.",
                composition: "explosion",
                soundEffect: "KRA-BLAM!",
                dialogue: ["Drone AI: AUTHORIZATION FAULT. EXCLUDE ALL SECTOR LIFE."]
              },
              {
                id: "nk-p5",
                type: "fight",
                imageDescription: "The plasma sword slices the drone in half along a digital screen glitch, leaving blue heat sparks tracing Kusanagi's dash trail.",
                composition: "speed-lines",
                soundEffect: "VZZZZZ-ZZT!",
                dialogue: ["Kusanagi: Overdrive... Engaged!"]
              }
            ]
          },
          {
            pageNumber: 3,
            layout: "diagonal-split",
            panels: [
              {
                id: "nk-p6",
                type: "action",
                imageDescription: "Kusanagi inserts the glowing crimson data-drive directly into his temple socket. Instantly, his HUD displays multiple glitch lines and error warnings.",
                composition: "zoom",
                soundEffect: "ZTTTTT!",
                dialogue: [
                  "Neural AI: HARMONIC ERROR. MEMORY VIRUS DETECTED.",
                  "Kusanagi: Ghh... This code... It is fighting back!"
                ]
              },
              {
                id: "nk-p7",
                type: "portrait",
                imageDescription: "Lara's panic-stricken face pops on a holographic call screen floating next to Kusanagi's face.",
                composition: "portrait-tall",
                dialogue: [
                  "Lara: Kusanagi! The Corp-Sec tactical squad has arrived! They are locking down the entire vertical block!",
                  "Kusanagi: No time to purge the file. I am taking the leap."
                ]
              }
            ]
          },
          {
            pageNumber: 4,
            layout: "action-heavy",
            panels: [
              {
                id: "nk-p8",
                type: "scenery",
                imageDescription: "Three sleek tactical hovercars with flashing blue sirens swoop around the building, targeting the mainframe windows with heavy spotlights.",
                composition: "wide",
                soundEffect: "WREEEEEEE",
                dialogue: ["Corp-Sec Pilot: Suspect spotted in Sector 4. Open fire!"]
              },
              {
                id: "nk-p9",
                type: "fight",
                imageDescription: "Dozens of high-energy purple plasma bolts smash through the structural windows. Glass shards fall down like a crystalline waterfall.",
                composition: "explosion",
                soundEffect: "POW-POW-BANG!",
              },
              {
                id: "nk-p10",
                type: "action",
                imageDescription: "Kusanagi running at maximum speed along the glass edge of the 100th floor skyscraper, plasma blade deflecting incoming energy rounds.",
                composition: "speed-lines",
                soundEffect: "T-T-T-T!",
                dialogue: ["Kusanagi: Lara! Position the carrier, now!"]
              }
            ]
          },
          {
            pageNumber: 5,
            layout: "focus-single",
            panels: [
              {
                id: "nk-p11",
                type: "climax",
                imageDescription: "Kusanagi leaps into the open sky over the futuristic abyss. He lands perfectly onto a rusty, custom-rigged heavy flying hover-bike piloted by Lara, speeding away as the corporate sirens wail behind them in the pitch-black rain.",
                composition: "zoom",
                soundEffect: "WHOOOOSH!",
                dialogue: [
                  "Lara: Got you! Hold on tight!",
                  "Kusanagi: ...We got the file. But Lara... I think the legendary Shinobi is talking inside my head."
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "love-4th-floor",
    title: "Love on the 4th Floor",
    originalTitle: "4階の君へ (4-kai no Kimi e)",
    author: "Miyuki Oshima",
    artist: "Miyuki Oshima",
    coverUrl: "romance",
    bannerColor: "from-rose-500 to-pink-900",
    synopsis: "An introverted architecture college student named Sora lives on the fourth floor of an old apartment complex, spending all his free nights sketching lonely municipal buildings. His world changes when Maya, an eccentric, cheerful illustrator moves next door, carrying a violin and a secret deadline.",
    rating: 4.9,
    status: "Completed",
    genres: ["Romance", "Drama", "Slice of Life"],
    releaseYear: 2023,
    popularRank: 3,
    chapters: [
      {
        id: "l4-ch-1",
        title: "The Shared Umbrella",
        chapterNumber: 1,
        pages: [
          {
            pageNumber: 1,
            layout: "diagonal-split",
            panels: [
              {
                id: "l4-p1",
                type: "scenery",
                imageDescription: "Heavy summer rain painting patterns on the pavement. People run by with transparent umbrellas. A rusty metal outdoor stairwell is wet.",
                composition: "wide",
                soundEffect: "SHHHH-SHHH",
                dialogue: ["Sora: I've always preferred the rain. It makes the rest of the world as quiet as my room."]
              },
              {
                id: "l4-p2",
                type: "portrait",
                imageDescription: "Maya is standing at the bottom of the staircase under the shelter, holding a heavy cardboard case with both hands as rain drips off her nose. She has a bright yellow umbrella tucked under her arm but closed.",
                composition: "portrait-tall",
                dialogue: ["Sora (thought): Ah, she's the new neighbor...", "Maya: Oh! Hello! Are you Sora?"]
              }
            ]
          },
          {
            pageNumber: 2,
            layout: "focus-single",
            panels: [
              {
                id: "l4-p3",
                type: "portrait",
                imageDescription: "Maya pops open her bright yellow umbrella, sharing it over both of their heads. She beams a wide, warm smile with a little band-aid on her cheek.",
                composition: "zoom",
                soundEffect: "POP!",
                dialogue: [
                  "Maya: It's big enough for two! Let's get these drawings upstairs together!",
                  "Sora (thought): For the first time... the rain got completely quiet."
                ]
              }
            ]
          },
          {
            pageNumber: 3,
            layout: "diagonal-split",
            panels: [
              {
                id: "l4-p4",
                type: "action",
                imageDescription: "Walking up the narrow, rusty outdoor iron staircase of the dusty brick building. The yellow umbrella is tilted back, sheltering them as water sloshes beneath their shoes.",
                composition: "wide",
                soundEffect: "CLANG... CLANG...",
                dialogue: [
                  "Sora: 4th floor is quite a trek with all those heavy comic layout boards...",
                  "Maya: Ah, it's great exercise! Plus, the light is best at the top!"
                ]
              },
              {
                id: "l4-p5",
                type: "portrait",
                imageDescription: "Maya's foot slips slightly on a rain-slick metal tread. Sora quickly reacts, grabbing her forearm to support her. Her face turns slightly pink.",
                composition: "zoom",
                soundEffect: "WHOOPS!",
                dialogue: [
                  "Sora: Watch out! These old steps are terribly slippery when wet.",
                  "Maya: Whew... safe! Thanks, Sora. You're surprisingly fast!"
                ]
              }
            ]
          },
          {
            pageNumber: 4,
            layout: "grid-3",
            panels: [
              {
                id: "l4-p6",
                type: "action",
                imageDescription: "Maya opens the wooden door of her small apartment, Room 402. Inside, the ceiling is decorated with golden fairy lights.",
                composition: "grid-corner",
                soundEffect: "CREEEAK",
                dialogue: ["Maya: Welcome to my creative den! Mind the mess, please!"]
              },
              {
                id: "l4-p7",
                type: "scenery",
                imageDescription: "A view of her warm apartment: canvases of adorable watercolors are stacked against the walls, ink brushes sit in colorful ceramic jars, and leafy green ivy is growing over a wide blueprint light-table.",
                composition: "wide",
                dialogue: ["Sora (thought): It's completely different from my dull room... It's overflowing with warmth and life."]
              },
              {
                id: "l4-p8",
                type: "portrait",
                imageDescription: "Sora sets her heavy paper portfolios down on her wooden table, brushing a wet strand of hair off his forehead.",
                composition: "portrait-tall",
                dialogue: ["Sora: You really do illustrate everything yourself. This is... amazing, Maya."]
              }
            ]
          },
          {
            pageNumber: 5,
            layout: "focus-single",
            panels: [
              {
                id: "l4-p9",
                type: "climax",
                imageDescription: "They both sit on a low windowsill cushion, holding unmatched steaming mugs of green tea. Outside, the rain dots the glass pane, throwing soft, ambient drops over their gentle smiles under the cozy amber lighting.",
                composition: "zoom",
                soundEffect: "SIP...",
                dialogue: [
                  "Maya: Thanks for helping me up, Neighbor. I think we're going to get along just fine.",
                  "Sora (thought): The rain is still falling... but for once, I don't feel lonely at all."
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "shadow-void",
    title: "Shadow of the Void",
    originalTitle: "虚無の影 (Kyomu no Kage)",
    author: "Atsushi Ito",
    artist: "Atsushi Ito",
    coverUrl: "fantasy",
    bannerColor: "from-slate-700 to-zinc-950",
    synopsis: "A high schooler inherits a local antique shop from his grandfather, only to realize the items inside are jailers holding back lovecraftian entities. To keep them sealed, he must solve the dark histories tied to each artifact, accompanied by a dynamic shadow kitty that feeds on curses.",
    rating: 4.6,
    status: "Ongoing",
    genres: ["Mystery", "Supernatural", "Thriller"],
    releaseYear: 2024,
    popularRank: 4,
    chapters: [
      {
        id: "sv-ch-1",
        title: "The Cursed Pocketwatch",
        chapterNumber: 1,
        pages: [
          {
            pageNumber: 1,
            layout: "diagonal-split",
            panels: [
              {
                id: "sv-p1",
                type: "scenery",
                imageDescription: "An old antique shop dusty shelves full of clock gears, weird glowing skulls, and ancient leather books in high shadow-contrast.",
                composition: "wide",
                soundEffect: "TICK... TOCK...",
                dialogue: ["Ren: Grandfather's letter said: 'Never let the grandfather clock strike thirteen.'", "I thought it was just a joke... Until now."]
              },
              {
                id: "sv-p2",
                type: "action",
                imageDescription: "A cute round pitch-black cat tail stretching and mutating into a towering shadow fiend with three white pupil-less eyes, staring directly at an old rusted watch on the counter.",
                composition: "zoom",
                soundEffect: "GGRRRRRR",
                dialogue: ["Kage: REN! It's waking up! The pocketwatch is leaking void energy!"]
              }
            ]
          },
          {
            pageNumber: 2,
            layout: "diagonal-split",
            panels: [
              {
                id: "sv-p2-2-1",
                type: "action",
                imageDescription: "The brass gears inside the pocketwatch begin spinning frantically in reverse. Crimson lightning arcs out of the watch face, scorching the wood.",
                composition: "speed-lines",
                soundEffect: "ZR-ZR-ZTTT!",
                dialogue: [
                  "Ren: Gggh! The wood is decaying just from touching the light!",
                  "Kage: It's an Abyssal Decay curse! My shadow form can only block it for twenty more seconds!"
                ]
              },
              {
                id: "sv-p2-2-2",
                type: "fight",
                imageDescription: "Kage leaps onto the watch, engulfing it in a dome of thick black shadow tendrils. The tendrils hiss and dissolve as they meet the crimson lightning.",
                composition: "explosion",
                soundEffect: "HISSSSSS!",
                dialogue: ["Kage: Hurry, Ren! Search grandfather's private counter drawer! Now!"]
              }
            ]
          },
          {
            pageNumber: 3,
            layout: "grid-3",
            panels: [
              {
                id: "sv-p2-3-1",
                type: "action",
                imageDescription: "Ren slides open a hidden wooden compartment beneath the register, throwing aside old keys and finding a velvet box holding a dusty stone inkwell and a brush.",
                composition: "zoom",
                soundEffect: "RUMMAGE",
                dialogue: ["Ren: This is... Grandfather's ritual Vermilion Ink!"]
              },
              {
                id: "sv-p2-3-2",
                type: "portrait",
                imageDescription: "Close-up of Ren's eyes widening with absolute grit as he uncaps the bottle. Red dye glows under the dim shop lights.",
                composition: "portrait-tall",
                dialogue: ["Ren: I've watched him paint these warding circles a thousand times. I can draw this!"]
              },
              {
                id: "sv-p2-3-3",
                type: "action",
                imageDescription: "Ren quickly throws a handful of white sea salt from an old bowl around the vibrating pocketwatch, forming an imperfect circle.",
                composition: "grid-corner",
                soundEffect: "SWSSSH",
              }
            ]
          },
          {
            pageNumber: 4,
            layout: "focus-single",
            panels: [
              {
                id: "sv-p2-4-1",
                type: "climax",
                imageDescription: "Ren slams the wet crimson brush directly onto the glass cover of the watch, completing a brilliant glowing eight-sided talisman seal. In an explosion of purifying light, the black sludge is sucked back into the dial, and Kage shrinks back into a chubby, regular black kitty sleeping lazily next to the locked watch.",
                composition: "zoom",
                soundEffect: "KA-CHING!",
                dialogue: [
                  "Kage: *Yawn* ...Phew, that was close. Your drawing style is quite sloppy, but it worked.",
                  "Ren: ...I guess my normal high-school life is officially over."
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "shadow-king",
    title: "Shadow King",
    originalTitle: "影の王 (Kage no Ō)",
    author: "Shinya Takahashi",
    artist: "Shinya Takahashi",
    coverUrl: "https://picsum.photos/400/600?1",
    bannerColor: "from-zinc-800 to-amber-950",
    synopsis: "A forgotten prince discovers a forbidden power of shadows and blood in the ancient dungeons of his kingdom, awakening an arcane legacy to reclaim his stolen birthright.",
    rating: 4.8,
    status: "Completed",
    genres: ["Action", "Fantasy", "Supernatural"],
    releaseYear: 2024,
    popularRank: 5,
    chapters: [
      {
        id: "sk-ch-1",
        title: "Chapter 1",
        chapterNumber: 1,
        pages: [
          {
            pageNumber: 1,
            layout: "image-only",
            panels: [],
            imageUrl: "https://picsum.photos/800/1200?11"
          },
          {
            pageNumber: 2,
            layout: "image-only",
            panels: [],
            imageUrl: "https://picsum.photos/800/1200?12"
          },
          {
            pageNumber: 3,
            layout: "image-only",
            panels: [],
            imageUrl: "https://picsum.photos/800/1200?13"
          }
        ]
      }
    ]
  },
  {
    id: "dragon-academy",
    title: "Dragon Academy",
    originalTitle: "竜の学校 (Ryū no Gakkō)",
    author: "Miri Sugimori",
    artist: "Daiki Sato",
    coverUrl: "https://picsum.photos/400/600?2",
    bannerColor: "from-amber-600 to-rose-950",
    synopsis: "Students train to become dragon riders at a legendary floating academy representing the empire's last line of defense.",
    rating: 4.5,
    status: "Ongoing",
    genres: ["Fantasy", "Action", "Adventure"],
    releaseYear: 2025,
    popularRank: 6,
    chapters: [
      {
        id: "da-ch-1",
        title: "Chapter 1",
        chapterNumber: 1,
        pages: [
          {
            pageNumber: 1,
            layout: "image-only",
            panels: [],
            imageUrl: "https://picsum.photos/800/1200?21"
          },
          {
            pageNumber: 2,
            layout: "image-only",
            panels: [],
            imageUrl: "https://picsum.photos/800/1200?22"
          }
        ]
      }
    ]
  },
  {
    id: "cyber-samurai-classic",
    title: "Cyber Samurai",
    originalTitle: "電脳侍 (Dennō Samurai)",
    author: "Hideki Endo",
    artist: "Yusuke Suzuki",
    coverUrl: "https://picsum.photos/400/600?3",
    bannerColor: "from-blue-600 to-cyan-950",
    synopsis: "A rogue cybernetic samurai fights crooked corporate synthetic forces across the neon rain-drenched streets of a futuristic city.",
    rating: 4.7,
    status: "Completed",
    genres: ["Sci-Fi", "Action", "Cyberpunk"],
    releaseYear: 2024,
    popularRank: 7,
    chapters: [
      {
        id: "cs-ch-1",
        title: "Chapter 1",
        chapterNumber: 1,
        pages: [
          {
            pageNumber: 1,
            layout: "image-only",
            panels: [],
            imageUrl: "https://picsum.photos/800/1200?31"
          },
          {
            pageNumber: 2,
            layout: "image-only",
            panels: [],
            imageUrl: "https://picsum.photos/800/1200?32"
          }
        ]
      }
    ]
  },
  {
    id: "spiritbound-exorcist",
    title: "Spiritbound Exorcist Academy",
    originalTitle: "霊縛祓魔アカデミア (Reibaku Futsumatsushi Akademia)",
    author: "Satoshi Umehara",
    artist: "Koji Kurata",
    coverUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=450&auto=format&fit=crop&q=80",
    bannerColor: "from-rose-700 to-indigo-950",
    synopsis: "In a world where intense negative human emotions crystallize into parasitic spectral entities, boys and girls are trained in specialized spiritual academies. Shin, a rookie transfer student with zero spiritual energy, harbors a terrifying secret: his body is a living container holding the legendary phantom emperor bound in black iron.",
    rating: 4.88,
    status: "Ongoing",
    genres: ["Action", "Supernatural", "School Life", "Fantasy"],
    releaseYear: 2025,
    popularRank: 8,
    chapters: [
      {
        id: "sbe-ch-1",
        title: "The Iron Vestige Seals",
        chapterNumber: 1,
        pages: [
          {
            pageNumber: 1,
            layout: "diagonal-split",
            panels: [
              {
                id: "sbe-p1",
                type: "scenery",
                imageDescription: "A towering traditional school gate sitting under heavy violet clouds. Electric cherry blossoms shed glowing purple petals into the evening.",
                composition: "wide",
                soundEffect: "HUMMM",
                dialogue: ["Narrator: Metropolitan Exorcism Academy. A shield against the dark..."]
              },
              {
                id: "sbe-p2",
                type: "portrait",
                imageDescription: "Shin, walking hesitantly through the courtyard dressed in black robes. Dark purple chains of energy fade in and out of his wrists.",
                composition: "portrait-tall",
                dialogue: [
                  "Shin: Day one. I just need to blend in. If my seals break...",
                  "Spectral Entity: Shin... Shin... Let me taste them!"
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "overtime-apex",
    title: "Overtime Apex",
    originalTitle: "オーバータイム・アペックス (Obātaimu Apekkusu)",
    author: "Daichi Hayashi",
    artist: "Ryoko Ota",
    coverUrl: "https://images.unsplash.com/photo-1544698310-74ea9d1c8258?w=450&auto=format&fit=crop&q=80",
    bannerColor: "from-orange-600 to-stone-900",
    synopsis: "At Seiryo High, volleyball is treated as a flawless science of spreadsheets and spatial angles. But when a short, raw streetball prodigy with insane jumps enters the gym, he shatters all analytics. Together with a cold former genius setter who is returning from an injury, they aim for the National brackets, living for the thrilling heartbeat of overtime.",
    rating: 4.79,
    status: "Ongoing",
    genres: ["Sports", "Drama", "Slice of Life"],
    releaseYear: 2024,
    popularRank: 9,
    chapters: [
      {
        id: "oa-ch-1",
        title: "The Zero-Second Spike",
        chapterNumber: 1,
        pages: [
          {
            pageNumber: 1,
            layout: "action-heavy",
            panels: [
              {
                id: "oa-p1",
                type: "scenery",
                imageDescription: "The massive gymnasium. The score board displays 24-25 in the final set. Sweat drips onto the sparkling wooden floors.",
                composition: "wide",
                soundEffect: "SKRRRRT!",
                dialogue: ["Coach: Playmaker Ken, set it! This is our last attack!"]
              },
              {
                id: "oa-p2",
                type: "fight",
                imageDescription: "Hiro leaps into the sky, his eyes wide with fiery orange light. His body looks suspended in mid-air way above the high nets.",
                composition: "speed-lines",
                soundEffect: "KAPOW!",
                dialogue: [
                  "Opponent Blocker: He's... flying?! At his height?!",
                  "Hiro: Throw me the ball, Ken! I'll break right through!!"
                ]
              }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "aether-alchemist",
    title: "Aether Alchemist Chronicles",
    originalTitle: "エーテル錬金術師の旅路 (Ēteru Renkinjutsu-shi no Tabiji)",
    author: "Hana Shinomori",
    artist: "Hana Shinomori",
    coverUrl: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=450&auto=format&fit=crop&q=80",
    bannerColor: "from-sky-700 to-amber-900",
    synopsis: "Armed with a golden condensing notebook, a cozy brass carriage, and a tiny element companion, a traveling cloud alchemist navigates the floating archipelagos of the upper atmosphere. In her search for the legendary clockwork garden, she stops to brew memories into soothing teas and heal weary flying sky-whales.",
    rating: 4.93,
    status: "Completed",
    genres: ["Fantasy", "Adventure", "Slice of Life"],
    releaseYear: 2023,
    popularRank: 10,
    chapters: [
      {
        id: "aac-ch-1",
        title: "The Cloud Brewer's Wagon",
        chapterNumber: 1,
        pages: [
          {
            pageNumber: 1,
            layout: "focus-single",
            panels: [
              {
                id: "aac-p1",
                type: "scenery",
                imageDescription: "A whimsical brass carriage flying on tiny solar sail wings above soft pastel-colored clouds. Floating islands dotted with windmills decorate the distant vista.",
                composition: "wide",
                soundEffect: "CHUG-CHUG-WHIR",
                dialogue: [
                  "Elira: Some alchemists turn lead into gold. Personally, I think an infusion of evening starlight makes a much better morning brew.",
                  "Squeak: *Happy squeaking noises!*"
                ]
              }
            ]
          }
        ]
      }
    ]
  }
];
