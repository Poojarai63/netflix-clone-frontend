import axios from "axios";
import { onAuthStateChanged } from "firebase/auth";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { firebaseAuth } from "../utils/firebase-config";
import Card from "../components/Card";
import styled from "styled-components";
import Navbar from "../components/Navbar";
import { getUsersLikedMovies } from "../store";
import { useDispatch, useSelector } from "react-redux";

export default function UserListedMovies() {
  const movies = useSelector((state) => state.netflix.movies) || [];

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [isScrolled, setIsScrolled] = useState(false);
  const [email, setEmail] = useState("");

  // Search States
  const [searchTerm, setSearchTerm] = useState("");
  const [inputValue, setInputValue] = useState("");

  // Firebase Auth
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      firebaseAuth,
      (currentUser) => {
        if (currentUser) {
          setEmail(currentUser.email);
        } else {
          navigate("/login");
        }
      }
    );

    return () => unsubscribe();
  }, [navigate]);

  // Fetch Movies
  useEffect(() => {
    if (email) {
      dispatch(getUsersLikedMovies(email));
    }
  }, [dispatch, email]);

  // Scroll Effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.pageYOffset !== 0);
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Search Function
  const handleSearch = () => {
    setSearchTerm(inputValue);
  };

  // Filter Movies
  const filteredMovies = movies.filter((movie) =>
    movie.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Container>
      <Navbar isScrolled={isScrolled} />

      <div className="content flex column">
        <div className="top-section">
          <h1>My List</h1>

          <input
            type="text"
            placeholder="Search movies..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />

          <button className="search-btn" onClick={handleSearch}>
            Search
          </button>
        </div>

        <div className="grid flex">
          {filteredMovies.length > 0 ? (
            filteredMovies.map((movie, index) => {
              return (
                <div className="movie-card" key={movie.id || index}>
                  <Card
                    movieData={movie}
                    index={index}
                    isLiked={true}
                  />
                </div>
              );
            })
          ) : (
            <h2>No Movies Found</h2>
          )}
        </div>
      </div>
    </Container>
  );
}

const Container = styled.div`
  background-color: black;
  min-height: 100vh;
  color: white;

  .content {
    margin: 2.3rem;
    margin-top: 8rem;
    gap: 3rem;
  }

  .top-section {
    display: flex;
    align-items: center;
    gap: 1rem;
    margin-left: 3rem;
    flex-wrap: wrap;
  }

  h1 {
    font-size: 2.5rem;
  }

  input {
    padding: 0.7rem 1rem;
    border-radius: 5px;
    border: none;
    outline: none;
    width: 250px;
    font-size: 1rem;
  }

  .search-btn {
    padding: 0.7rem 1.2rem;
    border: none;
    border-radius: 5px;
    background-color: #e50914;
    color: white;
    cursor: pointer;
    font-weight: bold;
    transition: 0.3s ease;
  }

  .search-btn:hover {
    background-color: #ff1e2d;
  }

  .grid {
    flex-wrap: wrap;
    gap: 1rem;
    margin-top: 2rem;
  }

  .movie-card {
    transition: transform 0.3s ease;
  }

  .movie-card:hover {
    transform: scale(1.05);
  }

  h2 {
    color: white;
    margin-left: 3rem;
  }
`;