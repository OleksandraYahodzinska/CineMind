const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/w780';

const getApiKey = () => import.meta.env.VITE_TMDB_API_KEY?.trim();

// Відповідність усіх 16 жанрів із Profile -> Preferences до ID жанрів у TMDB
const MOVIE_GENRE_IDS = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Family: 10751,
  Fantasy: 14,
  History: 36,
  Horror: 27,
  Mystery: 9648,
  Romance: 10749,
  'Sci-Fi': 878,
  Thriller: 53,
  War: 10752,
};

const TV_GENRE_IDS = {
  Action: 10759,
  Adventure: 10759,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Family: 10751,
  Fantasy: 10765,
  History: 99,
  Horror: 9648,
  Mystery: 9648,
  Romance: 18,
  'Sci-Fi': 10765,
  Thriller: 9648,
  War: 10768,
};

// Словник назв жанрів за ID TMDB (для миттєвого відображення на картках рекомендацій)
const GENRE_NAMES = {
  en: {
    28: 'Action',
    12: 'Adventure',
    16: 'Animation',
    35: 'Comedy',
    80: 'Crime',
    99: 'Documentary',
    18: 'Drama',
    10751: 'Family',
    14: 'Fantasy',
    36: 'History',
    27: 'Horror',
    10402: 'Music',
    9648: 'Mystery',
    10749: 'Romance',
    878: 'Sci-Fi',
    53: 'Thriller',
    10752: 'War',
    37: 'Western',
    10759: 'Action & Adventure',
    10765: 'Sci-Fi & Fantasy',
    10768: 'War & Politics',
  },
  ua: {
    28: 'Бойовик',
    12: 'Пригоди',
    16: 'Анімація',
    35: 'Комедія',
    80: 'Кримінал',
    99: 'Документальний',
    18: 'Драма',
    10751: 'Сімейний',
    14: 'Фентезі',
    36: 'Історичний',
    27: 'Жахи',
    10402: 'Музика',
    9648: 'Детектив',
    10749: 'Мелодрама',
    878: 'Фантастика',
    53: 'Трилер',
    10752: 'Військовий',
    37: 'Вестерн',
    10759: 'Бойовик і пригоди',
    10765: 'Фантастика і фентезі',
    10768: 'Війна і політика',
  },
};

const mapGenreIds = (ids = [], lang = 'en') => {
  const dict = GENRE_NAMES[lang] || GENRE_NAMES.en;
  return ids.map((id) => dict[id]).filter(Boolean).slice(0, 3);
};

// Пошук фільмів та серіалів за назвою
export async function searchTMDB(query, lang = 'en') {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Не знайдено VITE_TMDB_API_KEY у .env');
  if (!query.trim()) return [];

  const tmdbLang = lang === 'ua' ? 'uk-UA' : 'en-US';
  const url = `${BASE_URL}/search/multi?api_key=${apiKey}&language=${tmdbLang}&query=${encodeURIComponent(query)}&include_adult=false`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`TMDB Error: ${res.status}`);

  const data = await res.json();

  return (data.results || [])
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .slice(0, 8)
    .map((item) => {
      const isTv = item.media_type === 'tv';
      const releaseDate = isTv ? item.first_air_date : item.release_date;

      return {
        id: `tmdb_${item.media_type}_${item.id}`,
        tmdbId: item.id,
        mediaType: item.media_type,
        title: isTv ? item.name : item.title,
        originalTitle: isTv ? item.original_name : item.original_title,
        year: releaseDate ? releaseDate.slice(0, 4) : 'N/A',
        type: isTv ? 'TV series' : 'Movie',
        rating: item.vote_average ? Number(item.vote_average.toFixed(1)) : 0,
        poster: item.poster_path ? `${IMG_BASE}${item.poster_path}` : '',
        backdrop: item.backdrop_path ? `${BACKDROP_BASE}${item.backdrop_path}` : '',
        genres: mapGenreIds(item.genre_ids, lang),
        synopsis: item.overview || '',
      };
    });
}

// Рекомендації фільмів і серіалів на основі улюблених жанрів користувача (повертає великий пул для заміни)
export async function getTMDBRecommendations(favoriteGenres = ['Sci-Fi', 'Mystery'], lang = 'en') {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Не знайдено VITE_TMDB_API_KEY у .env');

  const tmdbLang = lang === 'ua' ? 'uk-UA' : 'en-US';

  const movieIds = [...new Set(favoriteGenres.map((g) => MOVIE_GENRE_IDS[g]).filter(Boolean))].join('|');
  const tvIds = [...new Set(favoriteGenres.map((g) => TV_GENRE_IDS[g]).filter(Boolean))].join('|');

  const movieUrl = `${BASE_URL}/discover/movie?api_key=${apiKey}&language=${tmdbLang}&sort_by=popularity.desc&vote_average.gte=7.0&vote_count.gte=250${movieIds ? `&with_genres=${movieIds}` : ''}`;
  const tvUrl = `${BASE_URL}/discover/tv?api_key=${apiKey}&language=${tmdbLang}&sort_by=popularity.desc&vote_average.gte=7.2&vote_count.gte=150${tvIds ? `&with_genres=${tvIds}` : ''}`;

  const [resMovies, resTv] = await Promise.all([fetch(movieUrl), fetch(tvUrl)]);
  const dataMovies = await resMovies.json();
  const dataTv = await resTv.json();

  const mapItem = (item, mediaType) => {
    const isTv = mediaType === 'tv';
    const releaseDate = isTv ? item.first_air_date : item.release_date;

    return {
      id: `tmdb_${mediaType}_${item.id}`,
      tmdbId: item.id,
      mediaType,
      title: isTv ? item.name : item.title,
      year: releaseDate ? releaseDate.slice(0, 4) : 'N/A',
      type: isTv ? 'TV series' : 'Movie',
      rating: item.vote_average ? Number(item.vote_average.toFixed(1)) : 0,
      poster: item.poster_path ? `${IMG_BASE}${item.poster_path}` : '',
      backdrop: item.backdrop_path
        ? `${BACKDROP_BASE}${item.backdrop_path}`
        : item.poster_path
          ? `${IMG_BASE}${item.poster_path}`
          : '',
      genres: mapGenreIds(item.genre_ids, lang),
      synopsis: item.overview || '',
    };
  };

  const tvItems = (dataTv.results || []).slice(0, 15).map((i) => mapItem(i, 'tv'));
  const movieItems = (dataMovies.results || []).slice(0, 15).map((i) => mapItem(i, 'movie'));

  // Чергуємо серіали та фільми (до 30 елементів у резерві)
  const combined = [];
  const maxLen = Math.max(tvItems.length, movieItems.length);
  for (let i = 0; i < maxLen; i++) {
    if (tvItems[i]) combined.push(tvItems[i]);
    if (movieItems[i]) combined.push(movieItems[i]);
  }

  return combined;
}

// Завантаження повної інформації (жанри, автор/режисер, переклади) перед додаванням у список
export async function getTMDBDetails(tmdbId, mediaType) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('Не знайдено VITE_TMDB_API_KEY у .env');

  const [resEn, resUa] = await Promise.all([
    fetch(`${BASE_URL}/${mediaType}/${tmdbId}?api_key=${apiKey}&language=en-US&append_to_response=credits`),
    fetch(`${BASE_URL}/${mediaType}/${tmdbId}?api_key=${apiKey}&language=uk-UA`),
  ]);

  const dataEn = await resEn.json();
  const dataUa = await resUa.json();

  const isTv = mediaType === 'tv';

  let creator = 'Unknown';
  if (isTv && dataEn.created_by?.length > 0) {
    creator = dataEn.created_by[0].name;
  } else if (!isTv && dataEn.credits?.crew) {
    const director = dataEn.credits.crew.find((c) => c.job === 'Director');
    if (director) creator = director.name;
  }

  const releaseDate = isTv ? dataEn.first_air_date : dataEn.release_date;

  return {
    id: `tmdb_${mediaType}_${tmdbId}`,
    tmdbId,
    mediaType,
    title: isTv ? dataEn.name : dataEn.title,
    titleUa: (isTv ? dataUa.name : dataUa.title) || (isTv ? dataEn.name : dataEn.title),
    creator,
    creatorUa: creator,
    year: releaseDate ? releaseDate.slice(0, 4) : 'N/A',
    type: isTv ? 'TV series' : 'Movie',
    rating: dataEn.vote_average ? Number(dataEn.vote_average.toFixed(1)) : 0,
    poster: dataEn.poster_path ? `${IMG_BASE}${dataEn.poster_path}` : '',
    genres: (dataEn.genres || []).map((g) => g.name),
    genresUa: (dataUa.genres || []).map((g) => g.name),
    synopsis: dataEn.overview || '',
    synopsisUa: dataUa.overview || dataEn.overview || '',
    status: 'plan_to_watch',
    moments: [],
    aiReflection: '',
  };
}