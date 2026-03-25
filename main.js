const API_KEY = "http://www.omdbapi.com/?i=tt3896198&apikey=7da6b770"; // Отримайте API ключ на https://www.omdbapi.com/ та замініть цей рядок

const app = document.getElementById("app");

// Створення стилів
const style = document.createElement("style");
style.textContent = `
body {
    font-family: Arial, sans-serif;
    margin: 0;
    padding: 20px;
    background-color: #f4f4f4;
}
.search-container {
    max-width: 600px;
    margin: 0 auto;
}
.search-input {
    width: 100%;
    padding: 10px;
    font-size: 16px;
    border: 1px solid #ccc;
    border-radius: 4px;
    box-sizing: border-box;
}
.results {
    margin-top: 20px;
}
.movie {
    display: flex;
    margin-bottom: 20px;
    padding: 10px;
    background: white;
    border-radius: 4px;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}
.movie img {
    width: 100px;
    height: 150px;
    object-fit: cover;
    margin-right: 15px;
}
.movie-info h3 {
    margin: 0 0 5px 0;
}
.movie-info p {
    margin: 5px 0;
    color: #666;
}
`;
document.head.appendChild(style);

// Створення елементів
const searchContainer = document.createElement("div");
searchContainer.className = "search-container";

const searchInput = document.createElement("input");
searchInput.type = "text";
searchInput.placeholder = "Введіть назву фільму...";
searchInput.className = "search-input";

const results = document.createElement("div");
results.className = "results";

searchContainer.appendChild(searchInput);
searchContainer.appendChild(results);
app.appendChild(searchContainer);

// Функція debounce для обмеження кількості запитів
function debounce(func, delay) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), delay);
  };
}

// Функція для отримання фільмів з API
async function fetchMovies(query) {
  if (!query.trim()) {
    results.innerHTML = "";
    return;
  }

  if (!API_KEY || API_KEY === "YOUR_API_KEY") {
    results.innerHTML =
      "<p>Вкажіть дійсний API ключ в main.js (const API_KEY = 'ваш_ключ').</p>";
    return;
  }

  try {
    const response = await fetch(
      `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(query)}`,
    );
    const data = await response.json();

    if (data.Response === "False") {
      throw new Error(data.Error || "Не вдалося отримати результати.");
    }

    displayMovies(data.Search || []);
  } catch (error) {
    console.error("Помилка при завантаженні фільмів:", error);
    results.innerHTML = `<p>Помилка при завантаженні даних: ${error.message}. Перевірте з'єднання з інтернетом та API ключ.</p>`;
  }
}

// Функція для відображення фільмів
function displayMovies(movies) {
  results.innerHTML = "";
  if (movies.length === 0) {
    results.innerHTML = "<p>Нічого не знайдено.</p>";
    return;
  }
  movies.forEach((movie) => {
    const movieDiv = document.createElement("div");
    movieDiv.className = "movie";
    const poster =
      movie.Poster !== "N/A"
        ? movie.Poster
        : "https://via.placeholder.com/100x150?text=No+Image";
    movieDiv.innerHTML = `
            <img src="${poster}" alt="${movie.Title}">
            <div class="movie-info">
                <h3>${movie.Title}</h3>
                <p>Рік: ${movie.Year}</p>
                <p>Тип: ${movie.Type}</p>
            </div>
        `;
    results.appendChild(movieDiv);
  });
}

// Додавання обробника події з debounce
searchInput.addEventListener(
  "input",
  debounce((e) => fetchMovies(e.target.value), 300),
);
