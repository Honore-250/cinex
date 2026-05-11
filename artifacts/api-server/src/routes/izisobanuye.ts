import { Router, type IRouter } from "express";

const router: IRouter = Router();

export type Interpreter = {
  slug: string;
  name: string;
  genres: string[];
  filmCount: number;
  description: string;
  knownFor: string[];
  photo: string | null;
  activeSince: string;
};

export type InterpreterFilm = {
  title: string;
  slug: string;
  type: "movie" | "series";
  url: string;
  posterUrl: string | null;
};

const INTERPRETERS: Interpreter[] = [
  {
    slug: "gaheza",
    name: "Gaheza",
    genres: ["Horror", "Action", "Thriller"],
    filmCount: 40,
    description: "One of the most prolific Agasobanuye interpreters, Gaheza is renowned for his intense horror and action dubbing. His voice brings raw energy to every film, making even the most terrifying scenes compelling for Rwandan audiences.",
    knownFor: ["Thrash", "Rosario", "Protector", "Pretty Lethal", "Wild Heart"],
    photo: null,
    activeSince: "2018",
  },
  {
    slug: "rocky",
    name: "Rocky",
    genres: ["Action", "Thriller", "Adventure"],
    filmCount: 30,
    description: "Rocky specializes in high-octane action and thriller films. His commanding voice style has made him a fan favorite for martial arts and adventure content.",
    knownFor: ["Kadamban", "50 States of Fright"],
    photo: null,
    activeSince: "2019",
  },
  {
    slug: "b-the-great",
    name: "B The Great",
    genres: ["Fantasy", "Drama", "Romance"],
    filmCount: 25,
    description: "B The Great is known for high-production fantasy and drama dubbing. His nuanced delivery brings emotional depth to complex storylines, making him the go-to interpreter for epic and romantic content.",
    knownFor: ["Miss Monte-Cristo", "Till The End Of The Moon", "They Will Kill You"],
    photo: null,
    activeSince: "2020",
  },
  {
    slug: "sankara",
    name: "Sankara",
    genres: ["Sci-Fi", "Action", "Horror"],
    filmCount: 28,
    description: "Sankara brings superhero and sci-fi films to life in Kinyarwanda. From Marvel to horror, his versatile voice style adapts to every genre with precision.",
    knownFor: ["Morbius"],
    photo: null,
    activeSince: "2019",
  },
  {
    slug: "perfect",
    name: "Perfect",
    genres: ["Action", "Drama", "Comedy"],
    filmCount: 35,
    description: "Perfect lives up to his name with consistent, high-quality dubbing across multiple genres. He is particularly known for South Asian action films.",
    knownFor: ["Badass Ravikumar", "Biker", "Made in Korea", "Sambhavam Adhyayam Onnu"],
    photo: null,
    activeSince: "2018",
  },
  {
    slug: "mungeli",
    name: "Mungeli",
    genres: ["Horror", "Action", "Thriller"],
    filmCount: 22,
    description: "Mungeli has carved a niche in horror and suspense-driven content. His expressive voice style keeps audiences on the edge of their seats.",
    knownFor: ["Scream 7", "Maa", "Thrash"],
    photo: null,
    activeSince: "2020",
  },
  {
    slug: "junior-giti",
    name: "Junior Giti",
    genres: ["Drama", "Romance", "Action"],
    filmCount: 18,
    description: "Junior Giti brings heartfelt emotion to dramatic and romantic films. His warm vocal tone resonates strongly with Rwandan audiences.",
    knownFor: ["Tere Naam"],
    photo: null,
    activeSince: "2021",
  },
  {
    slug: "siniya",
    name: "Siniya",
    genres: ["Action", "Adventure", "Sci-Fi"],
    filmCount: 20,
    description: "Siniya handles big-budget action and superhero content with energy and flair. His interpretations of blockbuster films are among the most-watched on the platform.",
    knownFor: ["Venom", "The Delta Force 1"],
    photo: null,
    activeSince: "2020",
  },
  {
    slug: "yeah-man",
    name: "Yeah Man",
    genres: ["Action", "Comedy", "Drama"],
    filmCount: 15,
    description: "Yeah Man is known for comedic timing and action-packed performances. His natural, conversational dubbing style connects well with modern audiences.",
    knownFor: ["A Thursday", "Brothers Under Fire", "Champion"],
    photo: null,
    activeSince: "2021",
  },
  {
    slug: "kappo",
    name: "Kappo",
    genres: ["Action", "Drama", "Thriller"],
    filmCount: 12,
    description: "Kappo delivers punchy, dynamic performances across a variety of genres. His action dubbing is particularly acclaimed.",
    knownFor: ["Back to the Past", "Mrithyunjay"],
    photo: null,
    activeSince: "2022",
  },
  {
    slug: "b-man",
    name: "B.Man",
    genres: ["Action", "Thriller"],
    filmCount: 10,
    description: "B.Man focuses on intense action and thriller content, bringing a gritty authenticity to every performance.",
    knownFor: ["Infiltrate"],
    photo: null,
    activeSince: "2022",
  },
  {
    slug: "p-k",
    name: "P.K",
    genres: ["Fantasy", "Adventure"],
    filmCount: 8,
    description: "P.K is known for fantasy and epic adventure dubbing, bringing beloved international franchises to Kinyarwanda speakers.",
    knownFor: ["The Hobbit: An Unexpected Journey"],
    photo: null,
    activeSince: "2022",
  },
  {
    slug: "jonathan",
    name: "Jonathan",
    genres: ["Thriller", "Drama"],
    filmCount: 9,
    description: "Jonathan brings a calm, measured intensity to thriller and drama content. His deliberate pacing draws audiences deep into the story.",
    knownFor: ["Send Help"],
    photo: null,
    activeSince: "2022",
  },
  {
    slug: "sikov",
    name: "Sikov",
    genres: ["Action", "Adventure"],
    filmCount: 7,
    description: "Sikov specializes in action-packed content with a dynamic, high-energy dubbing style.",
    knownFor: ["Apex"],
    photo: null,
    activeSince: "2023",
  },
  {
    slug: "chapa",
    name: "Chapa",
    genres: ["Action", "Drama"],
    filmCount: 6,
    description: "Chapa brings South Asian films to Rwandan audiences, known for emotional and high-energy performances.",
    knownFor: ["Yogi Da"],
    photo: null,
    activeSince: "2023",
  },
  {
    slug: "ambassador",
    name: "Ambassador",
    genres: ["Drama", "Action"],
    filmCount: 14,
    description: "Ambassador is known for refined, eloquent dubbing across drama and action genres.",
    knownFor: [],
    photo: null,
    activeSince: "2020",
  },
  {
    slug: "savimbi",
    name: "Savimbi",
    genres: ["Action", "Thriller"],
    filmCount: 11,
    description: "Savimbi delivers adrenaline-packed performances in action and thriller content.",
    knownFor: [],
    photo: null,
    activeSince: "2021",
  },
  {
    slug: "saga",
    name: "Saga",
    genres: ["Action", "Drama"],
    filmCount: 9,
    description: "Saga is versatile across action and drama, known for emotionally resonant dubbing.",
    knownFor: [],
    photo: null,
    activeSince: "2021",
  },
  {
    slug: "yanga",
    name: "Yanga",
    genres: ["Drama", "Romance"],
    filmCount: 8,
    description: "Yanga brings warmth and depth to romantic and dramatic content.",
    knownFor: [],
    photo: null,
    activeSince: "2022",
  },
];

const FILMS_BY_INTERPRETER: Record<string, InterpreterFilm[]> = {
  gaheza: [
    { title: "Thrash", slug: "thrash-by-gaheza", type: "movie", url: "https://agasobanuyenow.com/movies/thrash-by-gaheza", posterUrl: null },
    { title: "Rosario", slug: "rosario-by-gaheza", type: "movie", url: "https://agasobanuyenow.com/movies/rosario-by-gaheza", posterUrl: null },
    { title: "Protector", slug: "protector-by-gaheza", type: "movie", url: "https://agasobanuyenow.com/movies/protector-by-gaheza", posterUrl: null },
    { title: "Pretty Lethal", slug: "pretty-lethal-by-gaheza", type: "movie", url: "https://agasobanuyenow.com/movies/pretty-lethal-by-gaheza", posterUrl: null },
    { title: "Wild Heart", slug: "wild-heart-by-gaheza", type: "movie", url: "https://agasobanuyenow.com/movies/wild-heart-by-gaheza", posterUrl: null },
  ],
  rocky: [
    { title: "Kadamban", slug: "kadamban-by-rocky", type: "movie", url: "https://agasobanuyenow.com/movies/kadamban-by-rocky", posterUrl: null },
    { title: "50 States of Fright", slug: "50-states-of-fright-by-rocky", type: "movie", url: "https://agasobanuyenow.com/movies/50-states-of-fright-by-rocky", posterUrl: null },
  ],
  "b-the-great": [
    { title: "They Will Kill You", slug: "they-will-kill-you-by-b-the-great", type: "movie", url: "https://agasobanuyenow.com/movies/they-will-kill-you-by-b-the-great", posterUrl: null },
    { title: "Miss Monte-Cristo", slug: "miss-monte-cristo-by-b-the-great", type: "movie", url: "https://agasobanuyenow.com/movies/miss-monte-cristo-by-b-the-great", posterUrl: null },
    { title: "Till The End Of The Moon", slug: "till-the-end-of-the-moon-by-b-the-great", type: "series", url: "https://agasobanuyenow.com/movies/till-the-end-of-the-moon-by-b-the-great", posterUrl: null },
  ],
  sankara: [
    { title: "Morbius", slug: "morbius-by-sankara", type: "movie", url: "https://agasobanuyenow.com/movies/morbius-by-sankara", posterUrl: null },
  ],
  perfect: [
    { title: "Badass Ravikumar", slug: "badass-ravikumar-by-perfect", type: "movie", url: "https://agasobanuyenow.com/movies/badass-ravikumar-by-perfect", posterUrl: null },
    { title: "Biker", slug: "biker-by-perfect", type: "movie", url: "https://agasobanuyenow.com/movies/biker-by-perfect", posterUrl: null },
    { title: "Made in Korea", slug: "made-in-korea-by-perfect", type: "movie", url: "https://agasobanuyenow.com/movies/made-in-korea-by-perfect", posterUrl: null },
    { title: "Sambhavam Adhyayam Onnu", slug: "sambhavam-adhyayam-onnu-by-perfect", type: "movie", url: "https://agasobanuyenow.com/movies/sambhavam-adhyayam-onnu-by-perfect", posterUrl: null },
  ],
  mungeli: [
    { title: "Scream 7", slug: "scream-7-by-mungeli", type: "movie", url: "https://agasobanuyenow.com/movies/scream-7-by-mungeli", posterUrl: null },
    { title: "Maa", slug: "maa-by-mungeli", type: "movie", url: "https://agasobanuyenow.com/movies/maa-by-mungeli", posterUrl: null },
    { title: "Thrash", slug: "thrash-by-mungeli", type: "movie", url: "https://agasobanuyenow.com/movies/thrash-by-mungeli", posterUrl: null },
  ],
  "junior-giti": [
    { title: "Tere Naam", slug: "tere-naam-by-junior-giti", type: "movie", url: "https://agasobanuyenow.com/movies/tere-naam-by-junior-giti", posterUrl: null },
  ],
  siniya: [
    { title: "Venom", slug: "venom-by-siniya", type: "movie", url: "https://agasobanuyenow.com/movies/venom-by-siniya", posterUrl: null },
    { title: "The Delta Force 1", slug: "the-delta-force-1-by-siniya", type: "movie", url: "https://agasobanuyenow.com/movies/the-delta-force-1-by-siniya", posterUrl: null },
  ],
  "yeah-man": [
    { title: "A Thursday", slug: "a-thursday-by-yeah-man", type: "movie", url: "https://agasobanuyenow.com/movies/a-thursday-by-yeah-man", posterUrl: null },
    { title: "Brothers Under Fire", slug: "brothers-under-fire-by-yeah-man", type: "movie", url: "https://agasobanuyenow.com/movies/brothers-under-fire-by-yeah-man", posterUrl: null },
    { title: "Champion", slug: "champion-by-yeah-man", type: "movie", url: "https://agasobanuyenow.com/movies/champion-by-yeah-man", posterUrl: null },
  ],
  kappo: [
    { title: "Back to the Past", slug: "back-to-the-past-by-kappo", type: "movie", url: "https://agasobanuyenow.com/movies/back-to-the-past-by-kappo", posterUrl: null },
    { title: "Mrithyunjay", slug: "mrithyunjay-by-kappo", type: "movie", url: "https://agasobanuyenow.com/movies/mrithyunjay-by-kappo", posterUrl: null },
  ],
  "b-man": [
    { title: "Infiltrate", slug: "infiltrate-by-b.man", type: "movie", url: "https://agasobanuyenow.com/movies/infiltrate-by-b.man", posterUrl: null },
  ],
  "p-k": [
    { title: "The Hobbit: An Unexpected Journey", slug: "the-hobbit-an-unexpected-journey-by-p.k", type: "movie", url: "https://agasobanuyenow.com/movies/the-hobbit:-an-unexpected-journey-by-p.k", posterUrl: null },
  ],
  jonathan: [
    { title: "Send Help", slug: "send-help-by-jonathan", type: "movie", url: "https://agasobanuyenow.com/movies/send-help-by-jonathan", posterUrl: null },
  ],
  sikov: [
    { title: "Apex", slug: "apex-by-sikov", type: "movie", url: "https://agasobanuyenow.com/movies/apex-by-sikov", posterUrl: null },
  ],
  chapa: [
    { title: "Yogi Da", slug: "yogi-da-by-chapa", type: "movie", url: "https://agasobanuyenow.com/movies/yogi-da-by-chapa", posterUrl: null },
  ],
};

router.get("/izisobanuye", (_req, res): void => {
  res.json(INTERPRETERS);
});

router.get("/izisobanuye/:slug", (req, res): void => {
  const { slug } = req.params;
  const interpreter = INTERPRETERS.find((i) => i.slug === slug);
  if (!interpreter) {
    res.status(404).json({ error: "Interpreter not found" });
    return;
  }
  const films = FILMS_BY_INTERPRETER[slug] ?? [];
  res.json({ ...interpreter, films });
});

export default router;
