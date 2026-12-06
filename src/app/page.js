//AS1740 Jennifer Melin
"use client";
"use strict";
//jshint esversion: 9, strict: global

import { useState, useEffect } from "react";

const API_KEY = "ee080aff";

export default function Home() {
    // State variabler
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [error, setError] = useState("");
    const [editingId, setEdetingId] = useState(null);
    const [editRating, setEditRating] = useState("");
    const [editNote, setEditNote] = useState("");
    const [loaded, setLoaded] = useState(false);

    // Hämta favoriter från localStorage
    useEffect(() =>  {
        const saved = localStorage.getItem("favorites");
        if (saved) {
            setFavorites(JSON.parse(saved));
        }
        setLoaded(true);
    }, []);

    // Spara favoriter när de ändras
    useEffect(() => {
        if (loaded) {
            localStorage.setItem("favorites", JSON.stringify(favorites));
        }
    }, [favorites, loaded]);

    // Sök efter filmer med det som skrivits i sökrutan
    async function searchMovies(e) {
        e.preventDefault();
        setError("");
        if (!query.trim()) return;

        const res = await fetch(`https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(query)}`);

        const data = await res.json();

        if (data.Response === "True") {
            setResults(data.Search);
        } else {
            setResults([]);
            setError(data.Error);
        }
    }

    // Spara till favoriter, kollar först att filmen inte redan finns bland favoriter
    function addFavorite(movie) {
        if (favorites.some((f) => f.imdbID === movie.imdbID)) return;
        setFavorites([...favorites, {...movie, rating: "", note: ""}]);
    }

    // Radera från favoriter
    function removeFavorite(id) {
        setFavorites(favorites.filter((f) => f.imdbID !== id));
    }

    // Börja redigera
    function startEdit(movie) {
        setEdetingId(movie.imdbID);
        setEditRating(movie.rating);
        setEditNote(movie.note);
    }

    // Spara redigering
    function saveEdit(id) {
        setFavorites(favorites.map((f) => f.imdbID === id ? {...f, rating: editRating, note: editNote} : f));
        setEdetingId(null);
    }

    // Rensa sökresultatet
    function clearSearch() {
        setResults([]);
        setQuery("");
        setError("");
    }

    
    return (
        <main className="container">
            <h1>Favorit filmer</h1>
            {/* Sökformulär */}
            <form onSubmit={searchMovies} className="search">
                <input type="text" placeholder="Sök efter film" value={query} onChange={(e) => setQuery(e.target.value)}/>
                <button type="submit">Sök</button>
                <button type="button" onClick={clearSearch}>Rensa</button>
            </form>

            {/* Felmeddelande från API */}
            {error && <p className="error">{error}</p>}

            {/* Resultatslistan */}
            <ul className="list">
                {results.map((movie) => (
                    <li key={movie.imdbID} className="card">
                        {movie.Poster !== "N/A" && (
                            <img src={movie.Poster} alt={movie.Title} />
                        )}
                        <div>
                            <h3>{movie.Title}</h3>
                            <p>{movie.Year}</p>
                            <button onClick={() => addFavorite(movie)}>
                                Lägg till favoriter
                            </button>
                        </div>
                    </li>
                ))}
            </ul>

            <h2>Favoriter ({favorites.length})</h2>
            {/* Antalet favoriter */}
            {favorites.length === 0 && <p>Inga favoriter sparade</p>}
            
            {/* Favoritlistan med möjlighet att ta bort och redigera favoriter, sätta betyg och lägga en kommentar */}
            <ul className="list">
                {favorites.map((movie) => (
                    <li key={movie.imdbID} className="card">
                        {movie.Poster !== "N/A" && (
                            <img src={movie.Poster} alt={movie.Title} />
                        )}
                        <div>
                            <h3>{movie.Title}</h3>
                            <p>{movie.Year}</p>

                            {editingId === movie.imdbID ? (
                                <div className="edit">
                                    <input type="number" min="1" max="10" placeholder="Betyg 1-10" value={editRating} onChange={(e) => setEditRating(e.target.value)} />
                                    <input type="text" placeholder="anteckning" value={editNote} onChange={(e) => setEditNote(e.target.value)} />
                                    <button onClick={() => saveEdit(movie.imdbID)}>Spara</button>
                                    <button onClick={() => setEdetingId(null)}>Avbryt</button>
                                </div>
                            ) : (
                                <>
                                <p>Betyg: {movie.rating || "-"}</p>
                                <p>Anteckning: {movie.note || "-"}</p>
                                <button onClick={() => startEdit(movie)}>Redigera</button>
                                <button className="delete" onClick={() => removeFavorite(movie.imdbID)}>Ta bort</button>
                                </>
                            )}
                        </div>
                    </li>
                ))}
            </ul>
        </main>
    );
}