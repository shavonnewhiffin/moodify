import axios from "axios";
import dotenv from "dotenv";

// Gives us real value from the .env file without exposing it to the public
dotenv.config();

async function getAccessToken(){
    const response = await axios.post(
        "https://accounts.spotify.com/api/token",
        // client to client request no user authentication needed
        "grant_type=client_credentials",
        {
            headers: {
                Authorization:
                "Basic " +
                Buffer.from(
                    process.env.SPOTIFY_CLIENT_ID +
                    ":" +
                    process.env.SPOTIFY_CLIENT_SECRET
                ).toString("base64"),
                "Content-Type": "application/x-www-form-urlencoded"
            }
        }
    );
    return response.data.access_token;
}

function moodToGenre(mood){
    const mapping = {
        happy: "pop",
        sad: "blues",
        energetic: "workout",
        romantic: "love",
        angry: "rock",
        focused: "study",
    };

    return mapping[mood.toLowerCase()] || "pop";
}

async function getSongsByMood(mood){
    try {
        const token = await getAccessToken();
        const genre = moodToGenre(mood);

        const response = await axios.get(
            `https://api.spotify.com/v1/search?q=genre:${genre}&type=track&limit=10`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );
        const tracks = response.data.tracks.items;

        console.log(`Recommended songs for mood: ${mood}(${genre})\n`);
        tracks.forEach((track, i) => {
            console.log(
                `${i + 1}. ${track.name} - ${track.artists[0].name}\n${
                    track.external_urls.spotify
                }\n`
            )
        })
    } catch (error) {
        console.error("\nError fetching music:");
        console.error(error.response?.data || error.message);
    }
}

const mood = process.argv[2];

if (!mood) {
    console.log("\nPlease provide a mood.");
    console.log("\nExample: node moodMusic.js happy");
} else {
    getSongsByMood(mood);
}