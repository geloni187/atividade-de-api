const apiKey = "ffdcf93a87441a21a2b362b1bf8fc9aa";
const searchBtn = document.querySelector("#search-btn");
const cityInput = document.querySelector("#city-input");

async function getWeatherData(city) {
    if (!city) return;
    
    // Usamos a rota "forecast" que traz os próximos 5 dias
    const apiURL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${apiKey}&lang=pt_br`;

    try {
        const response = await fetch(apiURL);
        const data = await response.json();

        if (data.cod === "404") {
            showError();
            return;
        }

        displayWeather(data);
        saveToLocalStorage(data);
    } catch (err) {
        console.error("Erro:", err);
    }
}

function displayWeather(data) {
    document.querySelector("#weather-card").classList.remove("hidden");
    document.querySelector("#error-message").classList.add("hidden");

    // 1. Clima de Agora (Primeiro item da lista)
    const current = data.list[0];
    document.querySelector("#city-name").innerText = data.city.name;
    document.querySelector("#temperature").innerText = `${Math.round(current.main.temp)}°C`;
    document.querySelector("#description").innerText = current.weather[0].description;
    document.querySelector("#weather-icon").src = `https://openweathermap.org/img/wn/${current.weather[0].icon}@4x.png`;

    // 2. Previsão da Semana
    const forecastList = document.querySelector("#forecast-list");
    forecastList.innerHTML = "";

    // Filtramos para pegar os dados das 12:00 de cada dia
    const dailyData = data.list.filter(item => item.dt_txt.includes("12:00:00"));

    dailyData.forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');

        forecastList.innerHTML += `
            <div class="day-item">
                <span class="day-name">${dayName}</span>
                <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png" alt="clima">
                <span class="day-temp">${Math.round(day.main.temp)}°</span>
            </div>
        `;
    });

    // 3. Muda o fundo baseado no clima principal
    updateBackground(current.weather[0].main);
    cityInput.value = "";
}

function updateBackground(weather) {
    const main = weather.toLowerCase();
    const body = document.body;

    if (main.includes("rain")) {
        body.style.background = "linear-gradient(135deg, #374151 0%, #111827 100%)";
    } else if (main.includes("clear")) {
        body.style.background = "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)";
    } else if (main.includes("cloud")) {
        body.style.background = "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)";
    } else {
        body.style.background = "linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)";
    }
}

function showError() {
    document.querySelector("#weather-card").classList.add("hidden");
    document.querySelector("#error-message").classList.remove("hidden");
}

function saveToLocalStorage(data) {
    localStorage.setItem("clima_salvo", JSON.stringify(data));
}

window.onload = () => {
    const saved = localStorage.getItem("clima_salvo");
    if (saved) displayWeather(JSON.parse(saved));
};

searchBtn.addEventListener("click", () => getWeatherData(cityInput.value));
cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") getWeatherData(cityInput.value);
});