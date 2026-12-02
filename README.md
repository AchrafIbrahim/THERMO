# THERMO

A simple weather web app using visual crossing weather API. One of Intermediate Frontend project in Roadmap.sh. Below is the project link from Roadmap.sh
Roadmap Weather Web App project: https://roadmap.sh/projects/weather-app
Visual Crossing Weather API: https://www.visualcrossing.com/weather-api

> **Demo:** [Live Demo](thermo.ibrahaji01.workers.dev) 

## Feature
- **Feature 1:** The User should be able to enter a location into an input field
- **Feature 2:** The User will be presented with temperature, wind speed, likelihood of rain, and general weather i.e. Sunny, Raining, Cloudy etc.
- **Feature 3:** The User will be shown the previous and future 24 hour periods.
- **Feature 4:** The weather outlook can be refreshed by the user.

## Teknologi yang Digunakan
- HTML5, CSS, Vanilla Javascript
- Framework (CSSTailwind)

## Prasyarat
Pastikan perangkatmu sudah terpasang:
- [Tailwind]([https://nodejs.org](https://tailwindcss.com/docs/installation/using-vite))
- Git

## Cara Instalasi & Menjalankan

1. **Clone repository**
   ```bash
   git clone https://github.com
   cd repo-name
   ```

2. **dependency**
   ```bash
   npm install
   ```
   for complete guideline, see tailwind documentation in above link

3. **Setup API Key**
 Create account for Visual Crossing to get your own API Key. create config.js file as in example in public/src/js/config.example.js
   ```
   export const API_KEY = "YOUR API KEY HERE";
   ```

4. **Run application**
   ```bash
   Terminal 1: npm run watch:css
   Terminal 2: npm run dev
   ```
   Open local link provided in Terminal 2.

## Contribution
Open contribution on bug, issues, or pull request for new feature.

## License
This project using license [MIT](LICENSE).
