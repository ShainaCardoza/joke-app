const express = require("express");
const axios = require("axios");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Helper: map name to joke category based on first letter
function getJokeCategoryFromName(name) {
  const firstChar = name.trim()[0]?.toLowerCase() || "a";
  const charCode = firstChar.charCodeAt(0) - 97; // 0-25

  const categories = ["Programming", "Misc", "Dark", "Pun", "Spooky", "Christmas"];
  return categories[charCode % categories.length];
}

// Helper: map name length to joke type preference
function getJokeTypeFromName(name) {
  return name.length % 2 === 0 ? "twopart" : "single";
}

app.get("/api/joke", async (req, res) => {
  const { name } = req.query;

  if (!name || name.trim() === "") {
    return res.status(400).json({ error: "Name is required" });
  }

  const category = getJokeCategoryFromName(name);
  const type = getJokeTypeFromName(name);

  try {
    const response = await axios.get(
      `https://v2.jokeapi.dev/joke/${category}?type=${type}&blacklistFlags=nsfw,racist,sexist`
    );

    const jokeData = response.data;

    if (jokeData.error) {
      return res.status(500).json({ error: "Could not fetch a joke at this time." });
    }

    return res.json({
      name: name.trim(),
      category: jokeData.category,
      type: jokeData.type,
      joke:
        jokeData.type === "single"
          ? jokeData.joke
          : { setup: jokeData.setup, delivery: jokeData.delivery },
    });
  } catch (err) {
    console.error("JokeAPI error:", err.message);
    return res.status(500).json({ error: "Failed to fetch joke. Please try again." });
  }
});

app.listen(PORT, () => {
  console.log(`🎭 Joke server running at http://localhost:${PORT}`);
});
