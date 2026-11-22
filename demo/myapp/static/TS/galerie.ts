// Array cu imaginile din folderul ../MEDIA
const images: string[] = [
    "/static/MEDIA/uvt-intrare.jpg",
    "/static/MEDIA/UVT-hellouvt.jpg",
];

// Obtinem elementul principal din DOM
const mainImage = document.getElementById("carousel-image") as HTMLImageElement;

// Verificam daca elementul exista
if (!mainImage) throw new Error("Elementul #carousel-image nu a fost gasit");

let currentIndex = 0;

// Functie care schimba imaginea mare
function showNextImage() {
    mainImage.classList.add("fade");

    setTimeout(() => {
        currentIndex = (currentIndex + 1) % images.length;
        mainImage.src = images[currentIndex]!;
        mainImage.classList.remove("fade");
    }, 500);
}


setInterval(showNextImage, 2500);
