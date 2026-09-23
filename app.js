let input = document.querySelector("#input");
let resultbtn = document.querySelector("#resultbtn");
let weatherResult = document.querySelector("#weatherResult");

resultbtn.addEventListener("click", async () => {
    let city = input.value;

    if (city.trim() === "") {
        weatherResult.textContent = "Please enter a city name";
        return;
    }

    weatherResult.textContent = "loading...";
    try {
            let response = await fetch
    (`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);

    if(!response.ok) {
        weatherResult.textContent = "city not found";
        return;
    }

    let data = await response.json();

    if (data.results.length === 0) {
        weatherResult.textContent = "City not found";
    } else {

    let latitude = data.results[0].latitude;
    let longitude = data.results[0].longitude;

    let weatherURL =
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,wind_speed_10m,weather_code`;

    let weatherresponse = await fetch(weatherURL);
    let weatherdata = await weatherresponse.json();

    let temperature = weatherdata.current.temperature_2m;
    let windspeed = weatherdata.current.wind_speed_10m;

    let weathercode = weatherdata.current.weather_code;

   let condition = "";
  
if (weathercode === 0) {
    condition = "Clear Sky";

} else if (weathercode >= 1 && weathercode <= 3) {
    condition = "Cloudy";

} else if ([45, 48].includes(weathercode)) {
    condition = "Fog";
} else if ([51, 53, 55, 56, 57].includes(weathercode)) {
    condition = "Drizzle";

} else if ([61, 63, 65, 66, 67].includes(weathercode)) {
    condition = "Rain";

} else if ([71, 73, 75, 77, 85, 86].includes(weathercode)) {
    condition = "Snow";

} else if ([80, 81, 82].includes(weathercode)) {
    condition = "Rain Showers";

} else if ([95, 96, 99].includes(weathercode)) {
    condition = "Thunderstorm";

} else {
    condition = "Other";
}

    weatherResult.innerHTML = `
    <h2>${city}</h2>
    <p>temperature: ${temperature}°C</p>
    <p>windspeed: ${windspeed}km/h</p>
    <p>condition: ${condition}</p>
    `;

    }
} catch (error) {
    weatherResult.textContent = "Something went wrong. Please try again";
    console.log(error);
    }
});
