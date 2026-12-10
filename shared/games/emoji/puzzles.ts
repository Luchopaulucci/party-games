export type EmojiDifficulty = "facil" | "media" | "dificil";
export type EmojiKind = "peli" | "serie";

export interface EmojiPuzzle {
  id: string;
  puzzle: string;
  answer: string;
  kind: EmojiKind;
  difficulty: EmojiDifficulty;
}

export const EMOJI_DIFFICULTIES = ["todas", "facil", "media", "dificil"] as const;
export type EmojiDifficultyChoice = (typeof EMOJI_DIFFICULTIES)[number];

export const EMOJI_DIFFICULTY_LABEL: Record<EmojiDifficultyChoice, string> = {
  todas: "Todas",
  facil: "Fácil",
  media: "Media",
  dificil: "Difícil",
};

export const EMOJI_KIND_LABEL: Record<EmojiKind, string> = {
  peli: "Película",
  serie: "Serie",
};

export const EMOJI_PUZZLES: EmojiPuzzle[] = [
  { id: "leon", puzzle: "🦁👑🌅", answer: "El Rey León", kind: "peli", difficulty: "facil" },
  { id: "frozen", puzzle: "❄️👸⛄", answer: "Frozen", kind: "peli", difficulty: "facil" },
  { id: "toy", puzzle: "🤠🚀🧸", answer: "Toy Story", kind: "peli", difficulty: "facil" },
  { id: "shrek", puzzle: "🟢🧅🏰", answer: "Shrek", kind: "peli", difficulty: "facil" },
  { id: "titanic", puzzle: "🚢🧊💑", answer: "Titanic", kind: "peli", difficulty: "facil" },
  { id: "harry", puzzle: "⚡👓🧙", answer: "Harry Potter", kind: "peli", difficulty: "facil" },
  { id: "wars", puzzle: "🌌⚔️🤖", answer: "Star Wars", kind: "peli", difficulty: "facil" },
  { id: "nemo", puzzle: "🐠🌊👨", answer: "Buscando a Nemo", kind: "peli", difficulty: "facil" },
  { id: "jurasico", puzzle: "🦕🌴🚙", answer: "Jurassic Park", kind: "peli", difficulty: "facil" },
  { id: "spider", puzzle: "🕷️🧑🏙️", answer: "Spider-Man", kind: "peli", difficulty: "facil" },
  { id: "matrix", puzzle: "💊🕶️💻", answer: "Matrix", kind: "peli", difficulty: "facil" },
  { id: "coco", puzzle: "💀🎸🌺", answer: "Coco", kind: "peli", difficulty: "facil" },
  { id: "anillos", puzzle: "💍🧙🌋", answer: "El Señor de los Anillos", kind: "peli", difficulty: "facil" },
  { id: "sirenita", puzzle: "🧜‍♀️🌊🦀", answer: "La Sirenita", kind: "peli", difficulty: "facil" },
  { id: "friends", puzzle: "☕🛋️👫", answer: "Friends", kind: "serie", difficulty: "facil" },
  { id: "simpson", puzzle: "🍩📺💛", answer: "Los Simpson", kind: "serie", difficulty: "facil" },
  { id: "stranger", puzzle: "🚲🔦👧", answer: "Stranger Things", kind: "serie", difficulty: "facil" },
  { id: "thrones", puzzle: "👑🐉⚔️", answer: "Game of Thrones", kind: "serie", difficulty: "facil" },
  { id: "breaking", puzzle: "🧪🚐👨", answer: "Breaking Bad", kind: "serie", difficulty: "facil" },
  { id: "papel", puzzle: "💰🎭🔴", answer: "La Casa de Papel", kind: "serie", difficulty: "facil" },
  { id: "squid", puzzle: "🦑🟢🟥", answer: "El Juego del Calamar", kind: "serie", difficulty: "facil" },
  { id: "merlina", puzzle: "🖤👧🎻", answer: "Merlina", kind: "serie", difficulty: "facil" },

  { id: "padrino", puzzle: "🍊🎩🔫", answer: "El Padrino", kind: "peli", difficulty: "media" },
  { id: "futuro", puzzle: "⏰🚗⚡", answer: "Volver al futuro", kind: "peli", difficulty: "media" },
  { id: "interestelar", puzzle: "⏳🚀👨‍👧", answer: "Interestelar", kind: "peli", difficulty: "media" },
  { id: "gladiador", puzzle: "🏛️⚔️🦁", answer: "Gladiador", kind: "peli", difficulty: "media" },
  { id: "forrest", puzzle: "🏃🍫🪶", answer: "Forrest Gump", kind: "peli", difficulty: "media" },
  { id: "pulp", puzzle: "🍔🔫💃", answer: "Pulp Fiction", kind: "peli", difficulty: "media" },
  { id: "joker", puzzle: "🃏💄🪜", answer: "Joker", kind: "peli", difficulty: "media" },
  { id: "parasitos", puzzle: "🏠🌧️👨", answer: "Parásitos", kind: "peli", difficulty: "media" },
  { id: "origen", puzzle: "🌀😴🏙️", answer: "El origen", kind: "peli", difficulty: "media" },
  { id: "ojos", puzzle: "👁️✉️🇦🇷", answer: "El secreto de sus ojos", kind: "peli", difficulty: "media" },
  { id: "salvajes", puzzle: "🚗💥😡", answer: "Relatos salvajes", kind: "peli", difficulty: "media" },
  { id: "argentina", puzzle: "⚖️📼🇦🇷", answer: "Argentina, 1985", kind: "peli", difficulty: "media" },
  { id: "carroza", puzzle: "⚰️👵📞", answer: "Esperando la carroza", kind: "peli", difficulty: "media" },
  { id: "chihiro", puzzle: "🐲🛁👧", answer: "El viaje de Chihiro", kind: "peli", difficulty: "media" },
  { id: "dune", puzzle: "🏜️🪱👑", answer: "Dune", kind: "peli", difficulty: "media" },
  { id: "dark", puzzle: "⏳🕳️👦", answer: "Dark", kind: "serie", difficulty: "media" },
  { id: "peaky", puzzle: "🧢🔫🥃", answer: "Peaky Blinders", kind: "serie", difficulty: "media" },
  { id: "succession", puzzle: "👔💰👨", answer: "Succession", kind: "serie", difficulty: "media" },
  { id: "lastofus", puzzle: "🍄👧🔫", answer: "The Last of Us", kind: "serie", difficulty: "media" },
  { id: "mirror", puzzle: "📱🖤🪞", answer: "Black Mirror", kind: "serie", difficulty: "media" },
  { id: "sherlock", puzzle: "🔍🎩🇬🇧", answer: "Sherlock", kind: "serie", difficulty: "media" },
  { id: "marginal", puzzle: "🚓🔒🇦🇷", answer: "El marginal", kind: "serie", difficulty: "media" },
  { id: "okupas", puzzle: "🏠🍺🌃", answer: "Okupas", kind: "serie", difficulty: "media" },
  { id: "saul", puzzle: "⚖️📞🟨", answer: "Better Call Saul", kind: "serie", difficulty: "media" },

  { id: "pelea", puzzle: "🧼👊🩸", answer: "El club de la pelea", kind: "peli", difficulty: "dificil" },
  { id: "amelie", puzzle: "💚🌹📸", answer: "Amélie", kind: "peli", difficulty: "dificil" },
  { id: "fauno", puzzle: "🧚🌽🌙", answer: "El laberinto del fauno", kind: "peli", difficulty: "dificil" },
  { id: "blade", puzzle: "🌧️🤖🦉", answer: "Blade Runner", kind: "peli", difficulty: "dificil" },
  { id: "her", puzzle: "📱❤️🤖", answer: "Her", kind: "peli", difficulty: "dificil" },
  { id: "budapest", puzzle: "🏨🎀🧳", answer: "El gran hotel Budapest", kind: "peli", difficulty: "dificil" },
  { id: "arrival", puzzle: "👽⭕👩", answer: "La llegada", kind: "peli", difficulty: "dificil" },
  { id: "everything", puzzle: "👁️🧺🌀", answer: "Todo en todas partes al mismo tiempo", kind: "peli", difficulty: "dificil" },
  { id: "oppenheimer", puzzle: "💣🧠🔥", answer: "Oppenheimer", kind: "peli", difficulty: "dificil" },
  { id: "eterno", puzzle: "🧠❄️💔", answer: "Eterno resplandor de una mente sin recuerdos", kind: "peli", difficulty: "dificil" },
  { id: "reinas", puzzle: "🎲👔💰", answer: "Nueve reinas", kind: "peli", difficulty: "dificil" },
  { id: "getout", puzzle: "😱☀️🏡", answer: "Déjame salir", kind: "peli", difficulty: "dificil" },
  { id: "walle", puzzle: "🗑️🤖🌱", answer: "WALL·E", kind: "peli", difficulty: "dificil" },
  { id: "whiplash", puzzle: "🥁🩸🎵", answer: "Whiplash", kind: "peli", difficulty: "dificil" },
  { id: "severance", puzzle: "🏢🧠🛗", answer: "Severance", kind: "serie", difficulty: "dificil" },
  { id: "fleabag", puzzle: "👩🍷😳", answer: "Fleabag", kind: "serie", difficulty: "dificil" },
  { id: "detective", puzzle: "🦌🔍🌲", answer: "True Detective", kind: "serie", difficulty: "dificil" },
  { id: "madmen", puzzle: "🥃🚬📺", answer: "Mad Men", kind: "serie", difficulty: "dificil" },
  { id: "bear", puzzle: "🐻🔪👨‍🍳", answer: "The Bear", kind: "serie", difficulty: "dificil" },
  { id: "andor", puzzle: "⭐🔧🛰️", answer: "Andor", kind: "serie", difficulty: "dificil" },
  { id: "crown", puzzle: "👑🇬🇧📺", answer: "The Crown", kind: "serie", difficulty: "dificil" },
  { id: "office", puzzle: "📎🏢😐", answer: "The Office", kind: "serie", difficulty: "dificil" },
];
