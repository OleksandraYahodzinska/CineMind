export const mockMovies = [
  {
    id: '1',
    title: 'Supernatural',
    year: '2005 - 2020',
    type: 'TV series',
    rating: '8.4',
    poster: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4HIyTOgOSlkIsTWmd2HYtWzZzQJzyaF1asrtVmz2fCw&s=10', // Приблизний постер
    bgPoster: 'https://image.tmdb.org/t/p/w1280/nVRyd8hlg0ZgP906ChqZ8rYyZ8l.jpg',
    creator: 'Eric Kripke',
    genres: ['Dark fantasy', 'Monster hunt', 'Thriller', 'Horror'],
    synopsis: "Two brothers follow their father's footsteps as hunters, fighting evil supernatural beings of many kinds, including monsters, demons, and gods that roam the earth.",
    status: 'plan_to_watch', // або 'plan_to_watch'
    aiReflection: "Based on your notes, you deeply resonate with family sacrifice and the investigative dynamic between the brothers...",
    moments: [
      { id: 'm1', time: 'S3, Ep11 — 12:45', text: "He'd rather lose everything than leave his brother behind.", image: 'https://via.placeholder.com/300x170/31261E/fff?text=Scene+1' }
    ]
  },
  {
    id: '2',
    title: 'Mentalist',
    year: '2008 - 2015',
    type: 'TV series',
    rating: '8.7',
    poster: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLAZNZ2L4y7Mr01JjFy4oMKfmkkr9DHvPyypDMunSKAovq2SJcUBcrj1s&s=10',
    bgPoster: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTLAZNZ2L4y7Mr01JjFy4oMKfmkkr9DHvPyypDMunSKAovq2SJcUBcrj1s&s=10',
    creator: 'Bruno Heller',
    genres: ['Crime drama', 'Mystery thriller', 'Police procedural'],
    synopsis: "Jane uses highly developed observational skills to read people's minds and to solve murder cases.",
    status: 'plan_to_watch',
    aiReflection: null,
    moments: []
  },
  {
    id: '3',
    title: 'Dark',
    year: '2017 - 2020',
    type: 'TV series',
    rating: '8.7',
    poster: 'https://image.tmdb.org/t/p/w500/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg',
    bgPoster: 'https://image.tmdb.org/t/p/w1280/9l1eZiJHmhr5jIlthMdJN5OqKhl.jpg',
    creator: 'Baran bo Odar',
    genres: ['Sci-Fi', 'Thriller', 'Mystery'],
    synopsis: "A family saga with a supernatural twist, set in a German town where the disappearance of two young children exposes the relationships among four families.",
    status: 'watched',
    aiReflection: null,
    moments: []
  },
  {
    id: '4',
    title: 'Gravity Falls',
    year: '2012 - 2016',
    type: 'TV series',
    rating: '8.9',
    poster: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnhH5vNACgvEYbDLnmoeuVew7WegBD09FCTkHJ-g-8Pvw25Wzn5w0m4Zw&s=10',
    bgPoster: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTnhH5vNACgvEYbDLnmoeuVew7WegBD09FCTkHJ-g-8Pvw25Wzn5w0m4Zw&s=10',
    creator: 'Alex Hirsch',
    genres: ['Animation', 'Comedy', 'Mystery'],
    synopsis: "Twin siblings Dipper and Mabel Pines spend the summer at their great-uncle's tourist trap in the enigmatic town of Gravity Falls.",
    status: 'watched',
    aiReflection: "You seem to enjoy the clever foreshadowing and the mix of humor with genuine mystery in animation.",
    moments: [
      { id: 'm2', time: 'S1, Ep7 — 10:20', text: "Dipper clones himself... absolute chaos.", image: 'https://via.placeholder.com/300x170/31261E/fff?text=Clones' }
    ]
  }
];