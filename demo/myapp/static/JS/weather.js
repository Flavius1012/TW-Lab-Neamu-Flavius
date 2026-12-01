"use strict";
// API Card
// API Name:         Open-Meteo (Geocoding + Forecast)
// Base URL:         https://geocoding-api.open-meteo.com/v1  |  https://api.open-meteo.com/v1
// Endpoint used:    /search?name={city}&count=5
//                   /forecast?latitude={lat}&longitude={lon}&current=temperature_2m
// HTTP method:      GET
// Status code seen: 200
// Fields used:      results[].id, name, country, admin1, latitude, longitude;
//                   current.time, current.temperature_2m, current_units.temperature_2m
// Generic helper - works with any type T
async function getJSON(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        return await response.json();
    }
    finally {
        clearTimeout(timer);
    }
}
const statusEl = document.getElementById("status");
const resultsEl = document.getElementById("results");
// Display the current status message (Loading / Loaded / No results / Error)
function setStatus(text) {
    statusEl.textContent = text;
}
// Create a DOM card for one result item
// IMPORTANT: use createElement + textContent, NOT innerHTML with API data
function createCard(item) {
    const card = document.createElement("div");
    card.className = "card";
    const title = document.createElement("h3");
    title.textContent = item.place.name;
    const detail = document.createElement("p");
    const region = [item.place.admin1, item.place.country].filter(Boolean).join(", ");
    detail.textContent = region || "Regiune necunoscută";
    const temp = document.createElement("p");
    temp.className = "temp";
    temp.textContent = `${item.weather.current.temperature_2m}${item.weather.current_units.temperature_2m}`;
    card.appendChild(title);
    card.appendChild(detail);
    card.appendChild(temp);
    return card;
}
// Render an array of items into the results area
function render(items) {
    resultsEl.innerHTML = "";
    if (items.length === 0) {
        setStatus("No results found.");
        return;
    }
    items.forEach(item => resultsEl.appendChild(createCard(item)));
    setStatus(`Loaded ${items.length} result(s).`);
}
const searchForm = document.getElementById("searchForm");
const queryInput = document.getElementById("queryInput");
const searchBtn = document.getElementById("searchBtn");
// Build the request URLs
function buildGeoURL(query) {
    const BASE_URL = "https://geocoding-api.open-meteo.com/v1/search";
    return `${BASE_URL}?name=${encodeURIComponent(query)}&count=5`;
}
function buildForecastURL(place) {
    const BASE_URL = "https://api.open-meteo.com/v1/forecast";
    return `${BASE_URL}?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m`;
}
async function search() {
    const query = queryInput.value.trim();
    if (!query) {
        setStatus("Please enter a search term.");
        return;
    }
    // Disable the button while the request is in progress
    searchBtn.disabled = true;
    setStatus("Loading...");
    resultsEl.innerHTML = "";
    try {
        const geo = await getJSON(buildGeoURL(query));
        const places = geo.results ?? [];

        const forecasts = await Promise.all(places.map(place => getJSON(buildForecastURL(place))));
        const items = places.map((place, i) => ({
            place: place,
            weather: forecasts[i],
        }));
        render(items);
        // Save the last search term (Step 8)
        localStorage.setItem("lastQuery", query);
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown error";
        setStatus(`Load failed: ${msg}`);
    }
    finally {
        searchBtn.disabled = false; // re-enable the button
    }
}
searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    search();
});
// On page load, restore the previously saved search query
window.addEventListener("DOMContentLoaded", () => {
    const lastQuery = localStorage.getItem("lastQuery");
    if (lastQuery) {
        queryInput.value = lastQuery;
    }
});
