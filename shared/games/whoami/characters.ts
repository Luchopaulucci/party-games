export type WhoAmIPack = "futbolistas" | "famosos" | "bandas" | "actores" | "dibujos" | "superheroes";

export const WHOAMI_PACKS: { id: WhoAmIPack; label: string }[] = [
  { id: "futbolistas", label: "Futbolistas" },
  { id: "famosos", label: "Famosos argentinos" },
  { id: "bandas", label: "Bandas" },
  { id: "actores", label: "Actores" },
  { id: "dibujos", label: "Dibujos" },
  { id: "superheroes", label: "Superhéroes" },
];

export interface WhoAmICharacter {
  id: string;
  name: string;
  hint: string;
  pack: WhoAmIPack;
}

export const WHOAMI_CHARACTERS: WhoAmICharacter[] = [
  { id: "messi", pack: "futbolistas", name: "Lionel Messi", hint: "Rosario, la Pulga, siete Balones de Oro." },
  { id: "diego", pack: "futbolistas", name: "Diego Maradona", hint: "El 10. México 86 y una mano que todavía se discute." },
  { id: "dibu", pack: "futbolistas", name: "Emiliano Martínez", hint: "Ataja penales y después te baila en el área." },
  { id: "kun", pack: "futbolistas", name: "Sergio Agüero", hint: "El 9 de Independiente que después comentaba con esa risa." },
  { id: "riquelme", pack: "futbolistas", name: "Juan Román Riquelme", hint: "Pausa, perfil bajo y la última pelota parada de Boca." },
  { id: "gallardo", pack: "futbolistas", name: "Marcelo Gallardo", hint: "El Muñeco. River y cara de pocos amigos en el banco." },
  { id: "dimaria", pack: "futbolistas", name: "Ángel Di María", hint: "Fideo. La final de Lusail y un gol que paró un país." },
  { id: "scaloni", pack: "futbolistas", name: "Lionel Scaloni", hint: "El técnico que armó Qatar 2022 sin levantar la voz." },
  { id: "batistuta", pack: "futbolistas", name: "Gabriel Batistuta", hint: "Batigol. Definición de zurda y un tiro libre que volaba." },
  { id: "kempes", pack: "futbolistas", name: "Mario Kempes", hint: "El Matador. Mundial 78 y bigote de poster." },
  { id: "tevez", pack: "futbolistas", name: "Carlos Tevez", hint: "Apache. Fuerte, de cancha y de barrio." },
  { id: "zanetti", pack: "futbolistas", name: "Javier Zanetti", hint: "Pupi. El capitán eterno del Inter." },
  { id: "aimar", pack: "futbolistas", name: "Pablo Aimar", hint: "Payaso. River, Valencia y un toque que parecía lento." },
  { id: "veron", pack: "futbolistas", name: "Juan Sebastián Verón", hint: "La Brujita. Mediocampo, Estudiantes y Europa." },
  { id: "simeone", pack: "futbolistas", name: "Diego Simeone", hint: "El Cholo. Atlético de Madrid y un grito en la bandita." },
  { id: "julian", pack: "futbolistas", name: "Julián Álvarez", hint: "La Araña. City, Atlético y un Mundial de pibe." },
  { id: "enzo", pack: "futbolistas", name: "Enzo Fernández", hint: "Volante de Chelsea que salió campeón del mundo en Qatar." },
  { id: "depaul", pack: "futbolistas", name: "Rodrigo De Paul", hint: "El motor de la selección. Corre hasta el almacén." },

  { id: "mirtha", pack: "famosos", name: "Mirtha Legrand", hint: "Almuerza en televisión desde que el mundo es mundo." },
  { id: "moria", pack: "famosos", name: "Moria Casán", hint: "La one. Si no la cachás, no viste televisión argentina." },
  { id: "susana", pack: "famosos", name: "Susana Giménez", hint: "¿Qué hacés, chiquita? Rubia, living blanco, rating." },
  { id: "wanda", pack: "famosos", name: "Wanda Nara", hint: "Empresaria, media y una cantidad industrial de tapas." },
  { id: "lali", pack: "famosos", name: "Lali Espósito", hint: "De Cris Morena al Madison. Pop nacional con glitter." },
  { id: "tini", pack: "famosos", name: "Tini Stoessel", hint: "Violeta creció y se hizo festival." },
  { id: "charly", pack: "famosos", name: "Charly García", hint: "Lentes, piano y un país entero de canciones." },
  { id: "spinetta", pack: "famosos", name: "Luis Alberto Spinetta", hint: "El Flaco. Poesía y un jardín de gente." },
  { id: "mercedes", pack: "famosos", name: "Mercedes Sosa", hint: "La Negra. Voz que te para un acto escolar y una plaza." },
  { id: "gardel", pack: "famosos", name: "Carlos Gardel", hint: "Cada día canta mejor. Sombrero y sonrisa." },
  { id: "capusotto", pack: "famosos", name: "Diego Capusotto", hint: "Peter Capusotto, bombos y una tele que se ríe de sí misma." },
  { id: "marley", pack: "famosos", name: "Marley", hint: "Viajes, cámaras escondidas y «esto es increíble»." },
  { id: "guido", pack: "famosos", name: "Guido Kaczka", hint: "Preguntados, un living y un chiste cada quince segundos." },
  { id: "dolina", pack: "famosos", name: "Alejandro Dolina", hint: "La venganza será terrible. Noche, tangos y mitología barrial." },
  { id: "fontanarrosa", pack: "famosos", name: "Roberto Fontanarrosa", hint: "El Negro. Inodoro Pereyra y un café en Rosario." },
  { id: "darin", pack: "famosos", name: "Ricardo Darín", hint: "El secreto de sus ojos y cara de «yo ya lo sabía»." },
  { id: "francella", pack: "famosos", name: "Guillermo Francella", hint: "Casados con hijos y un país que lo cita de memoria." },
  { id: "bizarrap", pack: "famosos", name: "Bizarrap", hint: "BZRP. Sessiones, lentes y un beat que parte una previa." },
  { id: "duki", pack: "famosos", name: "Duki", hint: "Trap argentino, River Plate y un estadio cantando." },
  { id: "nicki", pack: "famosos", name: "Nicki Nicole", hint: "Rosario, rap y una voz que no pide permiso." },
  { id: "china", pack: "famosos", name: "La China Suárez", hint: "Actriz, tapas y un feed que es un culebrón." },
  { id: "coscu", pack: "famosos", name: "Coscu", hint: "Streamer cordobés, Coscu Army, casquito." },
  { id: "tato", pack: "famosos", name: "Tato Bores", hint: "El hombre de negro, monólogos de domingo y la política como sketch." },
  { id: "lesluthiers", pack: "famosos", name: "Les Luthiers", hint: "Humor erudito, instrumentos imposibles y un señor que explica de más." },

  { id: "soda", pack: "bandas", name: "Soda Stereo", hint: "Cerati, De música ligera y un estadio que todavía la canta." },
  { id: "redondos", pack: "bandas", name: "Los Redondos", hint: "Patricio Rey. Ji ji ji, un misil y un recital eterno." },
  { id: "renga", pack: "bandas", name: "La Renga", hint: "El cielo del sur. Rock de cancha y un himno de tribuna." },
  { id: "queen", pack: "bandas", name: "Queen", hint: "Freddie, bigote y un We Will Rock You que sale en cualquier casamiento." },
  { id: "beatles", pack: "bandas", name: "The Beatles", hint: "Cuatro de Liverpool. Yellow Submarine y el pelo largo." },
  { id: "miranda", pack: "bandas", name: "Miranda!", hint: "Don, Juliana y un pop de previa con signo de exclamación." },
  { id: "babasonicos", pack: "bandas", name: "Babasónicos", hint: "Yegua, Irresponsables y un rock raro que igual suena en la radio." },
  { id: "divididos", pack: "bandas", name: "Divididos", hint: "La aplanadora del rock. Spinetta los bendijo y el bajo te mueve el pecho." },
  { id: "tanbionica", pack: "bandas", name: "Tan Biónica", hint: "Ciudad mágica, Chano y un coro que se canta en el bondi." },
  { id: "coldplay", pack: "bandas", name: "Coldplay", hint: "Pulseras de luces, Yellow y un estadio amarillo." },
  { id: "abba", pack: "bandas", name: "ABBA", hint: "Dancing Queen, mamelucos brillosos y un karaoke obligatorio." },
  { id: "daftpunk", pack: "bandas", name: "Daft Punk", hint: "Cascos, Get Lucky y un robot que se retiró con un video." },

  { id: "oreiro", pack: "actores", name: "Natalia Oreiro", hint: "Muñeca brava, rubia y una telenovela que se vio en todo el barrio." },
  { id: "sbaraglia", pack: "actores", name: "Leonardo Sbaraglia", hint: "Plata dulce, cara de cine y un galán que envejece bien." },
  { id: "suar", pack: "actores", name: "Adrián Suar", hint: "Pol-ka, comedia y la cara de «yo produzco esto»." },
  { id: "peretti", pack: "actores", name: "Diego Peretti", hint: "El secreto de sus ojos y un tipo que parece tu tío y tu villano." },
  { id: "griselda", pack: "actores", name: "Griselda Siciliani", hint: "Educando a Nina, comedia y un timing de stand up." },
  { id: "brandoni", pack: "actores", name: "Luis Brandoni", hint: "Esperando la carroza y un viejo que discute en cualquier mesa." },
  { id: "lopilato", pack: "actores", name: "Luisana Lopilato", hint: "Rebelde Way, rubia y una serie que pasó por todos los colegios." },
  { id: "delaserna", pack: "actores", name: "Rodrigo de la Serna", hint: "El Diablo de La Casa de Papel y un argentino en Madrid." },
  { id: "dicaprio", pack: "actores", name: "Leonardo DiCaprio", hint: "Titanic, el oso y un Oscar que tardó una vida." },
  { id: "hanks", pack: "actores", name: "Tom Hanks", hint: "Forrest Gump, una caja de chocolates y la cara del tipo bueno." },
  { id: "pena", pack: "actores", name: "Florencia Peña", hint: "Casados con hijos, risa fuerte y un living de los 2000." },
  { id: "rago", pack: "actores", name: "Pablo Rago", hint: "El hijo de El secreto de sus ojos. Cara de pibe eterno." },

  { id: "homero", pack: "dibujos", name: "Homero Simpson", hint: "D'oh, donas y una planta nuclear en Springfield." },
  { id: "bob", pack: "dibujos", name: "Bob Esponja", hint: "Fondo de Bikini, una piña y un vecino que odia todo." },
  { id: "shrek", pack: "dibujos", name: "Shrek", hint: "Ogro verde, pantano y un burro que no se calla." },
  { id: "mickey", pack: "dibujos", name: "Mickey Mouse", hint: "Orejas redondas, guantes blancos y el castillo de Disney." },
  { id: "pikachu", pack: "dibujos", name: "Pikachu", hint: "Amarillo, cachetes rojos y un «pika» que parte un recreo." },
  { id: "mario", pack: "dibujos", name: "Mario", hint: "Bigote, overol rojo y un hongo que te hace grande." },
  { id: "goku", pack: "dibujos", name: "Goku", hint: "Pelo parado, esferas del dragón y un grito que se escucha en el barrio." },
  { id: "elsa", pack: "dibujos", name: "Elsa", hint: "Let it go, un castillo de hielo y una hermana pelirroja." },
  { id: "scooby", pack: "dibujos", name: "Scooby-Doo", hint: "Gran danés, Scooby galletas y una pandilla en una combi." },
  { id: "bugs", pack: "dibujos", name: "Bugs Bunny", hint: "¿Qué hay de nuevo, viejo? Zanahoria y un conejo gris." },
  { id: "stitch", pack: "dibujos", name: "Stitch", hint: "Experimento 626, azul, orejas grandes y una nena hawaiana." },
  { id: "peppa", pack: "dibujos", name: "Peppa Pig", hint: "Chanclas, un charco y una familia de chanchos." },

  { id: "spiderman", pack: "superheroes", name: "Spider-Man", hint: "Un gran poder, una gran responsabilidad y una máscara roja." },
  { id: "batman", pack: "superheroes", name: "Batman", hint: "Murciélago, Gotham y un millonario que no duerme." },
  { id: "ironman", pack: "superheroes", name: "Iron Man", hint: "Armadura roja, barba y un tipo que se llama Tony." },
  { id: "wonderwoman", pack: "superheroes", name: "Wonder Woman", hint: "Lazo, tiara y una amazona que para las balas." },
  { id: "hulk", pack: "superheroes", name: "Hulk", hint: "Verde, enojado y un científico que se rompe la remera." },
  { id: "superman", pack: "superheroes", name: "Superman", hint: "Capa, una S en el pecho y un periodista con lentes." },
  { id: "capamerica", pack: "superheroes", name: "Capitán América", hint: "Escudo redondo, un soldado congelado y «yo puedo hacer esto todo el día»." },
  { id: "thor", pack: "superheroes", name: "Thor", hint: "Martillo, pelo largo y un dios que habla como de teatro." },
  { id: "deadpool", pack: "superheroes", name: "Deadpool", hint: "Rojo, dos espadas y un tipo que le habla a la cámara." },
  { id: "blackpanther", pack: "superheroes", name: "Black Panther", hint: "Wakanda, garras y un traje violeta que absorbe los golpes." },
];

export function filterWhoAmI(packs?: string[]): WhoAmICharacter[] {
  const allowed = new Set(
    packs?.length ? packs.filter((p): p is WhoAmIPack => WHOAMI_PACKS.some((x) => x.id === p)) : WHOAMI_PACKS.map((p) => p.id),
  );
  if (allowed.size === 0) return WHOAMI_CHARACTERS;
  return WHOAMI_CHARACTERS.filter((c) => allowed.has(c.pack));
}
