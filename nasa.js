let todayMilliseconds = Date.now(); // data odierna in millisecondi

// calcolare quanti millisecondi ci sono in N giorni

let daysIntervalInMilliseconds = convertDaysToMilliseconds(12);

function convertDaysToMilliseconds(days) {
  return days * 24 * 60 * 60 * 1000;
}

// data di n giorni fa espressa in millisecondi
let startingDayMilliseconds = todayMilliseconds - daysIntervalInMilliseconds;

let today = createFormattedDate(todayMilliseconds); // oggetto Date che rappredenta la data odierna
let startingDay = createFormattedDate(startingDayMilliseconds);

function createFormattedDate(milliseconds) {
  // 1) creo un oggetto date
  let date = new Date(milliseconds);
  // 2) estraggo l anno il mese e il giorno
  let [year, month, day] = [
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - 1,
  ];

  // getMonth() ---> novembre 9 perche essendo un array parte da indice 0

  // 3) creo la stringa
  return `${year}-${month}-${day}`;
}
let ctx = document.querySelector("#myChart");

const DATI_MARTE =
  "https://mars.nasa.gov/rss/api/?feed=weather&category=msl&feedtype=json";
const MARS_DAYS = 30;

const API_KEY = "sYXe8hjWGtFTeNuq7RYgXq0gzKaV7djDx5TUAuuV";
// const APOD_URL = `https://api.nasa.gov/planetary/apod?api_key=${API_KEY}`;
const APOD_URL_DATE = `https://api.nasa.gov/planetary/apod?api_key=${API_KEY}&start_date=${startingDay}&end_date=${today}&thumbs=true`;

fetch(APOD_URL_DATE)
  .then((res) => res.json())
  .then((pictures) => {
    // createPictureOfTheDay(pictures[pictures.length - 1]);
    createPictureOfTheDay(pictures.at(-1)); // nuova sintassi ma uguale a quella sopra

    // prendo solo le foto dei giorni precedenti

    let galleryPicture = pictures.slice(0, pictures.length - 1);
    createPicturesGallery(galleryPicture); // array di tutte le foto tranne quella di oggi
  });

function createPictureOfTheDay(picture) {
  let mainPictures = document.querySelector("#main-picture");
  mainPictures.innerHTML = `
  <h1>Pic Of The Day</h1>
  <h3>${picture.title}</h3>
  <img src="${picture.url}"/>
  <p>${picture.explanation}</p>`;
}

// inizializzo un array vuoto
let picturesGalleryArray = [];
// seleziona l indice dell array
let selectedPictureIndex = 0;

function createPicturesGallery(pictures) {
  let picturesContainer = document.querySelector("#pictures-container");
  picturesGalleryArray.push(...pictures);
  pictures.map((picture) => {
    let pictureContainer = document.createElement("div");
    let image = document.createElement("img");
    image.src = checkMediaType(picture);

    // click evento per aprire la modale
    pictureContainer.addEventListener("click", () => {
      showModal(picture);
    });

    pictureContainer.append(image);
    picturesContainer.append(pictureContainer);
  });
}

function checkMediaType(picture) {
  if (picture.media_type === "video") {
    return picture.thumbnail_url;
  }
  if (picture.media_type === "image") {
    return picture.url;
  }
}

let modalWindowContainer = document.querySelector("#modal-window-container");
let closeButton = document.querySelector("#close-window");
let pictureDetailsImage = document.querySelector("#picture-image");
let pictureDetailsTitle = document.querySelector("#picture-title");
let pictureDetailsDescription = document.querySelector("#picture-description");

// funzione per aprire la modale
function showModal(picture) {
  selectedPictureIndex = picturesGalleryArray.findIndex(
    (element) => element === picture
  );

  if (selectedPictureIndex <= 0) {
    prevArrow.style.display = "none";
  } else {
    prevArrow.style.display = "block";
  }
  if (selectedPictureIndex >= picturesGalleryArray.length - 1) {
    nextArrow.style.display = "none";
  } else {
    nextArrow.style.display = "block";
  }

  modalWindowContainer.style.display = "flex";
  pictureDetailsDescription.textContent = picture.explanation;
  pictureDetailsTitle.textContent = picture.title;
  pictureDetailsImage.src = picture.url;
}

closeButton.addEventListener("click", () => {
  modalWindowContainer.style.display = "none";
});

window.addEventListener("keyup", (e) => {
  if (e.key === "ArrowRight") {
    showModal(picturesGalleryArray[selectedPictureIndex + 1]);
  }
  if (e.key === "ArrowLeft") {
    showModal(picturesGalleryArray[selectedPictureIndex - 1]);
  }
  if (e.key === "Escape") {
    modalWindowContainer.style.display = "none";
  }
});

let prevArrow = document.querySelector("#prev");
let nextArrow = document.querySelector("#next");

prevArrow.addEventListener("click", () => {
  showModal(picturesGalleryArray[selectedPictureIndex - 1]);
});
nextArrow.addEventListener("click", () => {
  showModal(picturesGalleryArray[selectedPictureIndex + 1]);
});

async function getMarsData() {
  const res = await fetch(DATI_MARTE);
  const marsData = await res.json();
  //   console.log(marsData.soles);
  // ESTRARRE DA TUTTI I 4000+ GIORNI SOLO L ULTIMO ANNO (668SOLS)

  // con il ciclo for
  //   let lastMartianYear = [];
  //   for (let i = 0; i < MARS_YEAR; i++) {
  //     lastMartianYear.push(marsData.soles[i]);
  //   }
  // CON .SLICE
  let lastMartianYear = marsData.soles.slice(0, MARS_DAYS).reverse();
  return lastMartianYear;
}

async function startProgram() {
  let marsYearData = await getMarsData();
  drawChart(marsYearData);
}

startProgram();

function drawChart(weatherData) {
  new Chart(ctx, {
    // dati meteo di marte
    type: "line",
    data: {
      datasets: [
        {
          // linea temperatura massima
          label: "Max Temp",
          data: weatherData,
          borderColor: "red",
        },
        {
          // linea temperatura minima
          label: "Min Temp",
          data: weatherData,
          borderColor: "blue",
        },
      ],
    },

    options: {
      scales: {
        x: {
          title: {
            display: true,
            text: "Giorni di Marte (sol)",
          },
        },
        y: {
          title: {
            display: true,
            text: "Temperatura in gradi °C",
          },
        },
      },
      parsing: {
        // scelgo la chiave dell oggetto che indica il numero dei giorni
        xAxisKey: ["sol"],
        // scelgo la chiave dell oggetto da estrarre e mostrare nel grafico
        yAxisKey: ["max_temp", "min_temp"],
      },
    },
  });
}
