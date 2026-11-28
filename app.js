let input = document.querySelector("#input");
let resultbtn = document.querySelector("#resultbtn");
let weatherResult = document.querySelector("#weatherResult");
let citySuggestions = document.querySelector("#citySuggestions");



async function getWeather(cityData) {
    try {

let latitude = cityData.latitude;
let longitude = cityData.longitude;

let weatherURL =
`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,weather_code`;

let weatherresponse = await fetch(weatherURL);

if (!weatherresponse.ok) {
    weatherResult.textContent = "Unable to get weather data. Please try again.";
    return;
}

let weatherdata = await weatherresponse.json();

if (!weatherdata.current) {
    weatherResult.textContent = "Weather data is unavailable.";
    return;
}

let temperature = weatherdata.current.temperature_2m;
let windspeed = weatherdata.current.wind_speed_10m;
let weathercode = weatherdata.current.weather_code;


let condition = "";
let weatherIcon = "";

if (weathercode === 0) {
    condition = "Clear Sky";
    weatherIcon = "☀️";
} else if (weathercode >= 1 && weathercode <= 3) {
    condition = "Cloudy";
    weatherIcon = "⛅";
} else if ([45, 48].includes(weathercode)) {
    condition = "Fog";
    weatherIcon = "🌫️";
} else if ([51, 53, 55, 56, 57].includes(weathercode)) {
    condition = "Drizzle";
    weatherIcon = "🌦️";
} else if ([61, 63, 65, 66, 67].includes(weathercode)) {
    condition = "Rain";
    weatherIcon = "🌧️";
} else if ([71, 73, 75, 77, 85, 86].includes(weathercode)) {
    condition = "Snow";
    weatherIcon = "❄️";
} else if ([80, 81, 82].includes(weathercode)) {
    condition = "Rain Showers";
    weatherIcon = "🌦️";
} else if ([95, 96, 99].includes(weathercode)) {
    condition = "Thunderstorm";
    weatherIcon = "⛈️";
} else {
    condition = "Other";
} 
weatherResult.innerHTML = `
    <h2>${cityData.name}</h2>

    <div class="weather-icon">${weatherIcon}</div>

    <div class="temperature">
        ${temperature}°C
    </div>

    <h3>${condition}</h3>

    <p>💨 Wind: ${windspeed} km/h</p>
`;

}  catch (error) {
    weatherResult.textContent = "Unable to load weather. Please try again.";
    console.log(error);
}
}


async function searchCity() {

    let city = input.value.trim();

    if (city === "") {
        weatherResult.textContent = "Please enter a city name";
        return;
    }

    citySuggestions.innerHTML = "";
    weatherResult.innerHTML = `
    <p>Searching cities...</p>
    <div class="loader"></div>
`;

    try {
        let response = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=10`
        );

        if (!response.ok) {
            weatherResult.textContent = "City search failed. Please try again.";
            return;
        }

        let data = await response.json();

        if (!data.results || data.results.length === 0) {
            weatherResult.textContent = "City not found";
            return;
        }

        weatherResult.textContent = "Select your city:";

        data.results.forEach((location) => {
            let suggestion = document.createElement("button");

            suggestion.type = "button";

            suggestion.textContent =
            `${location.name} — ${location.admin1 ? location.admin1 + ", " : ""}${location.country}`;

            suggestion.addEventListener("click", async () => {
            citySuggestions.innerHTML = "";
            input.value = location.name;
            weatherResult.innerHTML = `
            <p>Loading weather...</p>
            <div class="loader"></div>`;

    await getWeather(location);
});

            citySuggestions.appendChild(suggestion);
        });

    } catch (error) {
        weatherResult.textContent = "Something went wrong. Please try again.";
        console.log(error);
    }
}

resultbtn.addEventListener("click", searchCity);
input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchCity();
    }
});