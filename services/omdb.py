import os
import requests


OMDB_API_URL = "https://www.omdbapi.com/"


def search_movies(title):
    """Search movies by title using OMDb."""

    api_key = os.getenv("OMDB_API_KEY")

    if not api_key:
        return {
            "success": False,
            "error": "OMDb API key is not configured."
        }

    if not title or not title.strip():
        return {
            "success": False,
            "error": "Movie title is required."
        }

    try:
        response = requests.get(
            OMDB_API_URL,
            params={
                "apikey": api_key,
                "s": title.strip(),
                "type": "movie"
            },
            timeout=10
        )

        response.raise_for_status()
        data = response.json()

        if data.get("Response") == "False":
            return {
                "success": False,
                "error": data.get("Error", "No movies found.")
            }

        return {
            "success": True,
            "data": data
        }

    except requests.RequestException as error:
        return {
            "success": False,
            "error": f"API request failed: {error}"
        }


def get_movie_details(imdb_id):
    """Get detailed information about a movie using its IMDb ID."""

    api_key = os.getenv("OMDB_API_KEY")

    if not api_key:
        return {
            "success": False,
            "error": "OMDb API key is not configured."
        }

    if not imdb_id:
        return {
            "success": False,
            "error": "IMDb ID is required."
        }

    try:
        response = requests.get(
            OMDB_API_URL,
            params={
                "apikey": api_key,
                "i": imdb_id,
                "plot": "full"
            },
            timeout=10
        )

        response.raise_for_status()
        data = response.json()

        if data.get("Response") == "False":
            return {
                "success": False,
                "error": data.get("Error", "Movie not found.")
            }

        return {
            "success": True,
            "data": data
        }

    except requests.RequestException as error:
        return {
            "success": False,
            "error": f"API request failed: {error}"
        }