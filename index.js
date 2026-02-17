import express from "express";
import axios from "axios";
import bodyParser from "body-parser";

const app = express();
const port = process.env.PORT || 3000;

// PASTE YOUR API KEY HERE
const API_KEY = "3f7987bd7620c76ef4f154a2f806b3e6"; 

app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.render("index.ejs", { weather: null, error: null });
});

app.post("/", async (req, res) => {
  const city = req.body.city;
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

  try {
    const response = await axios.get(url);
    const data = response.data;
    
    // Determine background class based on weather condition
    let weatherClass = 'default';
    const mainWeather = data.weather[0].main.toLowerCase();
    
    if (mainWeather.includes('clear')) weatherClass = 'clear';
    else if (mainWeather.includes('cloud')) weatherClass = 'clouds';
    else if (mainWeather.includes('rain') || mainWeather.includes('drizzle')) weatherClass = 'rain';
    else if (mainWeather.includes('snow')) weatherClass = 'snow';
    else if (mainWeather.includes('thunder')) weatherClass = 'thunder';

    // Organize all the details we need for the iOS look
    const weatherData = {
        name: data.name,
        temp: Math.round(data.main.temp),
        feels_like: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        wind: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        category: weatherClass // This controls the background color
    };

    res.render("index.ejs", { weather: weatherData, error: null });

  } catch (error) {
    res.render("index.ejs", { weather: null, error: "City not found. Please try again." });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});