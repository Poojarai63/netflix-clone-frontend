import {
  configureStore,
  createAsyncThunk,
  createSlice,
} from "@reduxjs/toolkit";
import axios from "axios";
import { API_KEY, TMDB_BASE_URL } from "../utils/constants";

const initialState = {
  movies: [],
  genresLoaded: false,
  genres: [],
};

// ================= GENRES =================

export const getGenres = createAsyncThunk(
  "netflix/genres",
  async () => {
    const {
      data: { genres },
    } = await axios.get(
      "https://api.themoviedb.org/3/genre/movie/list?api_key=a1c261fc11e5bf545a36628bbb0ce45a"
    );

    return genres;
  }
);

// ================= CREATE MOVIES ARRAY =================

const createArrayFromRawData = (array, moviesArray, genres) => {
  array.forEach((movie) => {
    const movieGenres = [];

    movie.genre_ids.forEach((genre) => {
      const name = genres.find(({ id }) => id === genre);

      if (name) movieGenres.push(name.name);
    });

    if (movie.backdrop_path) {
      moviesArray.push({
        id: movie.id,
        name: movie?.original_name
          ? movie.original_name
          : movie.original_title,
        image: movie.backdrop_path,
        genres: movieGenres.slice(0, 3),
      });
    }
  });
};

// ================= FETCH RAW DATA =================

const getRawData = async (api, genres, paging = false) => {
  const moviesArray = [];

  for (let i = 1; moviesArray.length < 60 && i < 10; i++) {
    const {
      data: { results },
    } = await axios.get(`${api}${paging ? `&page=${i}` : ""}`);

    createArrayFromRawData(results, moviesArray, genres);
  }

  return moviesArray;
};

// ================= FETCH MOVIES BY GENRE =================

export const fetchDataByGenre = createAsyncThunk(
  "netflix/genre",
  async ({ genre, type }, thunkAPI) => {
    const {
      netflix: { genres },
    } = thunkAPI.getState();

    return getRawData(
      `https://api.themoviedb.org/3/discover/${type}?api_key=a1c261fc11e5bf545a36628bbb0ce45a&with_genres=${genre}`,
      genres
    );
  }
);

// ================= FETCH TRENDING MOVIES =================

export const fetchMovies = createAsyncThunk(
  "netflix/trending",
  async ({ type }, thunkAPI) => {
    const {
      netflix: { genres },
    } = thunkAPI.getState();

    return getRawData(
      `${TMDB_BASE_URL}/trending/${type}/week?api_key=${API_KEY}`,
      genres,
      true
    );
  }
);

// ================= GET USER LIKED MOVIES =================

export const getUsersLikedMovies = createAsyncThunk(
  "netflix/getLiked",
  async (email) => {
    const {
      data: { movies },
    } = await axios.get(
      `https://sigma-gpt-backend-5nce-bbxw6wvgt-pooja-rais-projects.vercel.app/api/user/liked/${email}`
    );

    return movies;
  }
);

// ================= REMOVE MOVIE =================

export const removeMovieFromLiked = createAsyncThunk(
  "netflix/deleteLiked",
  async ({ movieId, email }) => {
    const {
      data: { movies },
    } = await axios.put(
      "https://sigma-gpt-backend-5nce-bbxw6wvgt-pooja-rais-projects.vercel.app/api/user/remove",
      {
        email,
        movieId,
      }
    );

    return movies;
  }
);

// ================= SLICE =================

const NetflixSlice = createSlice({
  name: "Netflix",
  initialState,

  extraReducers: (builder) => {
    builder.addCase(getGenres.fulfilled, (state, action) => {
      state.genres = action.payload;
      state.genresLoaded = true;
    });

    builder.addCase(fetchMovies.fulfilled, (state, action) => {
      state.movies = action.payload;
    });

    builder.addCase(fetchDataByGenre.fulfilled, (state, action) => {
      state.movies = action.payload;
    });

    builder.addCase(getUsersLikedMovies.fulfilled, (state, action) => {
      state.movies = action.payload;
    });

    builder.addCase(removeMovieFromLiked.fulfilled, (state, action) => {
      state.movies = action.payload;
    });
  },
});

// ================= STORE =================

export const store = configureStore({
  reducer: {
    netflix: NetflixSlice.reducer,
  },
});

export const { setGenres, setMovies } = NetflixSlice.actions;