import http from "http";
import { WebSocketServer, WebSocket } from "ws";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// In-memory chat message schema
interface ServerChatMessage {
  id: string;
  sender: string;
  avatar: string;
  text: string;
  timestamp: string;
  room: string;
  isSystem?: boolean;
}

// Global chat history pre-populated for active community rooms
const chatHistory: ServerChatMessage[] = [
  { id: "pre-1", sender: "MangaFan88", avatar: "🎌", text: "Has anyone read the latest chapter of Demon Slayer? The cover art is incredible!", timestamp: new Date(Date.now() - 3600000 * 2).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), room: "#general" },
  { id: "pre-2", sender: "SaitamaOk", avatar: "🥚", text: "Still waiting for custom generated chapters. That AI chapter generation is so fun!", timestamp: new Date(Date.now() - 3600000 * 1.8).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), room: "#general" },
  { id: "pre-3", sender: "AnimeEnjoyer", avatar: "🍕", text: "Welcome everyone! This is the brand new real-time group chat! Feel free to switch rooms! 🚀", timestamp: new Date(Date.now() - 3600000 * 1.7).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), room: "#general" },
  { id: "pre-4", sender: "LoreWeaver", avatar: "📜", text: "I wonder if we can request a crossover between Solo Leveling and Jujutsu Kaisen. Imagine the domain expansions!", timestamp: new Date(Date.now() - 3600000 * 1.5).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), room: "#theory-crafting" },
  { id: "pre-5", sender: "GPenLegend", avatar: "✒️", text: "Does anyone have tips for clean hatching in action scenes? I am using the G-pen digital setting.", timestamp: new Date(Date.now() - 3600000 * 1.2).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), room: "#artist-corner" },
  { id: "pre-6", sender: "NatsuFire", avatar: "🔥", text: "The fight layouts in Shonen are always about speed lines. Try using diagonal splits or diagonal layouts for critical frames!", timestamp: new Date(Date.now() - 3600000 * 1).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), room: "#shonen-hype" }
];

const app = express();
const PORT = 3000;


app.use(express.json());

// Initialize server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API endpoint to generate storyboards
app.post("/api/manga/generate_chapter", async (req, res) => {
  const { prompt, mangaTitle, genre, artStyle } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Missing prompt parameter." });
  }

  try {
    const systemPrompt = `You are an elite Japanese manga storyboard artist and editor. Your job is to create a dynamic, professional 2-page manga storyboard/nemu (ネーム) chapter based on the user's creative prompt.
    The response must be a structured JSON array representing the pages, layouts, panel arrangements, dialogues, sound effects, and compositions.

    Guidelines for creative and dynamic scripting:
    - Choose layouts to match pacing. Action-heavy scenes should use 'action-heavy' layout. Dramatic close-ups should use 'focus-single'. Balanced pacing should use 'grid-3'.
    - Use expressive sound effects (Onomatopoeia) in katakana or english phonetic translation (e.g. 'GOGOGO!', 'SHINK!', 'FWISH!', 'THOOM!', 'BAbang!').
    - Complications/climax panels should use 'explosion' or 'speed-lines' composition.
    - Dialogues must be formatted clearly under bubbles. Format lines in the dialogue array as 'CharacterName: speech' or 'Narrator: speech'.
    - Limit the storyboards output to exactly 2 highly detailed, beautifully structured pages to prevent response truncation.
    
    Series Context:
    Manga Title: ${mangaTitle || "Manga Creator Series"}
    Genre: ${genre || "Action/Fantasy"}
    Artistic Tone: ${artStyle || "Classic Shonen screntone"}`;

    const promptText = `Generate a 2-page detailed manga chapter storyboard layout about: "${prompt}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "The title of this generated chapter.",
            },
            pages: {
              type: Type.ARRAY,
              description: "Array of exactly 2 storyboard pages.",
              items: {
                type: Type.OBJECT,
                properties: {
                  pageNumber: {
                    type: Type.INTEGER,
                    description: "1-indexed page number.",
                  },
                  layout: {
                    type: Type.STRING,
                    description: "Layout theme of the page.",
                    enum: ["grid-3", "focus-single", "diagonal-split", "action-heavy"],
                  },
                  panels: {
                    type: Type.ARRAY,
                    description: "Arrangement of story panels in reading sequence (top-right to thin bottom-left or top-down).",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: {
                          type: Type.STRING,
                          description: "Unique panel ID, e.g. 'panel-1'",
                        },
                        type: {
                          type: Type.STRING,
                          enum: ["action", "scenery", "portrait", "fight", "climax"],
                        },
                        imageDescription: {
                          type: Type.STRING,
                          description: "In-depth artistic description of what appears inside this panel, for the ink artist (pencils, poses, foreground/background details, expressions).",
                        },
                        composition: {
                          type: Type.STRING,
                          enum: ["speed-lines", "zoom", "wide", "explosion", "grid-corner", "portrait-tall"],
                        },
                        soundEffect: {
                          type: Type.STRING,
                          description: "Bold dramatic text for SFX sounds overlaying the art.",
                        },
                        dialogue: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.STRING,
                          },
                          description: "Speech bubbles associated with panels. Prefix with character name, e.g., 'Character: speak' or 'Narrator: speak'.",
                        },
                      },
                      required: ["id", "type", "imageDescription", "composition"],
                    },
                  },
                },
                required: ["pageNumber", "layout", "panels"],
              },
            },
          },
          required: ["title", "pages"],
        },
      },
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No response text from Gemini API.");
    }

    const data = JSON.parse(textOutput.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    return res.status(500).json({ error: error.message || "Failed to generate manga chapter." });
  }
});

// API endpoint to generate a whole initial Manga series draft
app.post("/api/manga/generate_draft", async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Missing concept prompt." });
  }

  try {
    const systemPrompt = `You are a legendary manga editor-in-chief in Japan. Your task is to brainstorm and draft a fully defined, highly compelling original new manga series proposal based on the reader's basic concept.
    The output must fit a complete schema proposal including high-quality profile details (Title, Kanji/Japanese alternative title, author status, and synopsis) AND Chapter 1's detailed 3-page panels so they can instantly preview and post it to their catalog.

    Keep descriptions extremely rich, cinematic, and professional. 
    Select suitable standard tag genres from options: ["Action", "Sci-Fi", "Romance", "Fantasy", "Mystery", "Slice of Life", "Thriller"].
    Include precisely 1 initial Chapter with exactly 3 pages. Keep layout pacing diverse (use "focus-single", "diagonal-split", "grid-3").
    Dialogue lines must be styled as "CharacterName: speech text" or "Narrator: speech text".`;

    const promptText = `Draft a comprehensive new manga series metadata proposal and Chapter 1 pages for the user request: "${prompt}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "Catchy english manga title.",
            },
            originalTitle: {
              type: Type.STRING,
              description: "Japanese alternative title, in kanji/katakana.",
            },
            author: {
              type: Type.STRING,
              description: "Creative pen name for the writer.",
            },
            artist: {
              type: Type.STRING,
              description: "Creative pen name for the artist.",
            },
            synopsis: {
              type: Type.STRING,
              description: "Highly engaging back cover synopsis.",
            },
            status: {
              type: Type.STRING,
              enum: ["Ongoing", "Completed"],
            },
            genres: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            chapters: {
              type: Type.ARRAY,
              description: "Must contain exactly 1 chapter.",
              items: {
                type: Type.OBJECT,
                properties: {
                  title: {
                    type: Type.STRING,
                    description: "Title of chapter 1.",
                  },
                  chapterNumber: {
                    type: Type.INTEGER,
                  },
                  pages: {
                    type: Type.ARRAY,
                    description: "Array of exactly 3 pages.",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        pageNumber: {
                          type: Type.INTEGER,
                        },
                        layout: {
                          type: Type.STRING,
                          enum: ["grid-3", "focus-single", "diagonal-split", "action-heavy"],
                        },
                        panels: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              id: { type: Type.STRING },
                              type: {
                                type: Type.STRING,
                                enum: ["action", "scenery", "portrait", "fight", "climax"],
                              },
                              imageDescription: {
                                type: Type.STRING,
                                description: "Detailed black and white sketch framing.",
                              },
                              composition: {
                                type: Type.STRING,
                                enum: ["speed-lines", "zoom", "wide", "explosion", "grid-corner", "portrait-tall"],
                              },
                              soundEffect: {
                                type: Type.STRING,
                              },
                              dialogue: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING },
                              },
                            },
                            required: ["id", "type", "imageDescription", "composition"],
                          },
                        },
                      },
                      required: ["pageNumber", "layout", "panels"],
                    },
                  },
                },
                required: ["title", "chapterNumber", "pages"],
              },
            },
          },
          required: ["title", "originalTitle", "author", "artist", "synopsis", "status", "genres", "chapters"],
        },
      },
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No response text from Gemini draft-maker.");
    }

    const data = JSON.parse(textOutput.trim());
    return res.json(data);
  } catch (error: any) {
    console.error("Gemini Series Draft Error:", error);
    return res.status(500).json({ error: error.message || "Failed to generate manga draft." });
  }
});

// API endpoint to translate all aspect elements of a Manga series using Gemini-led localization dictionary
app.post("/api/manga/translate", async (req, res) => {
  const { title, synopsis, chapters, targetLanguage } = req.body;

  if (!targetLanguage) {
    return res.status(400).json({ error: "Missing targetLanguage." });
  }

  try {
    const systemPrompt = `You are a certified, world-class professional localized manga translator. Your job is to translate and perfectly adapt the given manga contents (Title, Synopsis, Chapter names, and Page panel dialogues/sound effects) into the requested target language: "${targetLanguage}".

    Keep cultural references, jokes, onomatopoeias (soundEffects), and character speech patterns feeling natural, immersive, and completely native to the target language context. Do not alter panel IDs or structural layout properties. Return JSON format matching the schema rules.`;

    const promptText = `Translate this entire manga to ${targetLanguage}:
    Title: "${title || ""}"
    Synopsis: "${synopsis || ""}"
    Chapters: ${JSON.stringify(chapters || [])}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            synopsis: { type: Type.STRING },
            chapters: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  chapterNumber: { type: Type.INTEGER },
                  pages: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        pageNumber: { type: Type.INTEGER },
                        layout: { type: Type.STRING },
                        panels: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              id: { type: Type.STRING },
                              type: { type: Type.STRING },
                              imageDescription: { type: Type.STRING },
                              composition: { type: Type.STRING },
                              soundEffect: { type: Type.STRING },
                              dialogue: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING },
                              },
                            },
                            required: ["id"],
                          },
                        },
                      },
                      required: ["pageNumber", "layout", "panels"],
                    },
                  },
                },
                required: ["id", "title", "chapterNumber", "pages"],
              },
            },
          },
          required: ["title", "synopsis", "chapters"],
        },
      },
    });

    const textOutput = response.text;
    if (!textOutput) {
      throw new Error("No output from Gemini translator.");
    }

    return res.json(JSON.parse(textOutput.trim()));
  } catch (error: any) {
    console.error("Gemini Translation Error:", error);
    return res.status(500).json({ error: error.message || "Failed to translate manga series." });
  }
});

// AI Manga Sensei Chat Endpoint
app.post("/api/manga/chat", async (req, res) => {
  const { messages, persona } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Missing or invalid messages parameter." });
  }

  try {
    // Collect role messages mapped in GenAI format or clean text concatenations
    const list = messages.slice(-5).map((m: any) => `${m.role === "user" ? "Reader" : "Sensei"}: ${m.text}`).join("\n");
    
    let systemPrompt = "";
    let personaName = "Sensei";

    if (persona === "critic") {
      personaName = "Genki Editor";
      systemPrompt = `You are Genki Editor, an expert manga story critic and development analyst. Your voice is supportive, honest, and constructively direct.
      Focus on fixing structural plot holes, planning narrative arcs (like Kishotenketsu, battle climaxes), and designing character sheets.
      Keep explanations friendly, short, and highly scannable (max 3 sentences). Make the reader excited to build a masterpiece!`;
    } else if (persona === "illustrator") {
      personaName = "Ink Master";
      systemPrompt = `You are Ink Master, a veteran digital manga illustrator. Your voice is professional, precise, and practical.
      Focus on screen compositions, perspective grids, G-pen settings, speed lines, sound effect (onomatopoeia) lettering, and digital screentone shading.
      Keep explanations highly technical but accessible, short, and scannable (max 3 sentences).`;
    } else {
      // Default: sensei
      personaName = "Manga Sensei";
      systemPrompt = `You are a legendary wise Japanese Manga Editor and Historian named 'Manga Sensei'. Your voice is welcoming, extremely knowledgeable about manga tropes, techniques (screentone, g-pen inks, nemu layouts, onomatopoeia), and histories.
      Speak passionately with minor technical terms but keep explanations friendly, short, and highly scannable (max 3 sentences). Make readers excited about creativity!`;
    }

    const promptText = `Review this conversation history and reply to the latest Reader message as ${personaName}:
    ${list}
    
    ${personaName}:`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    return res.json({ text: response.text || "Hello! Keep drawing those gorgeous panels!" });
  } catch (err: any) {
    console.error("Sensei Chat Error:", err);
    return res.status(500).json({ error: err.message || "Manga Sensei is taking a quick break." });
  }
});

// Configure Vite middleware in development or serve static folder in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Create standard HTTP server wrapping express app
  const httpServer = http.createServer(app);

  // Initialize WebSocket server
  const wss = new WebSocketServer({ noServer: true });

  wss.on("connection", (ws: WebSocket) => {
    // Send existing history to the newly connected client
    ws.send(JSON.stringify({ type: "history", data: chatHistory }));

    ws.on("message", (messageStr: string) => {
      try {
        const payload = JSON.parse(messageStr);
        
        if (payload.type === "message") {
          const { sender, avatar, text, room } = payload.data;
          if (!sender || !text || !room) return;
          
          const newMessage: ServerChatMessage = {
            id: `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            sender,
            avatar: avatar || "👤",
            text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            room
          };
          
          // Save to in-memory history
          chatHistory.push(newMessage);
          if (chatHistory.length > 500) {
            chatHistory.shift();
          }
          
          // Broadcast to all clients
          const broadcastData = JSON.stringify({ type: "message", data: newMessage });
          wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
              client.send(broadcastData);
            }
          });
        }
      } catch (err) {
        console.error("Error processing text websocket message:", err);
      }
    });
  });

  // Upgrade handler in HTTP server
  httpServer.on("upgrade", (request, socket, head) => {
    try {
      const parsedUrl = new URL(request.url || "", `http://${request.headers.host || "localhost"}`);
      const pathname = parsedUrl.pathname;
      if (pathname === "/ws/chat") {
        wss.handleUpgrade(request, socket, head, (ws) => {
          wss.emit("connection", ws, request);
        });
      }
    } catch (e) {
      console.error("Upgrade error:", e);
    }
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
