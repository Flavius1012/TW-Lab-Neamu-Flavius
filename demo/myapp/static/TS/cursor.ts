// Creeaza un element div care va fi cursorul personalizat
const cursor = document.createElement("div");
// Seteaza un ID pentru acest element ca sa putem aplica stiluri CSS usor
cursor.id = "cursor";
// Adauga elementul creat in corpul documentului, astfel incat sa fie vizibil pe pagina
document.body.appendChild(cursor);

// Initializam variabila pentru nuanta culorii la 0
let hue = 0;

// Asculta evenimentul de miscare a mouse-ului pe intreaga pagina
document.addEventListener("mousemove", (e: MouseEvent) => {
    // Actualizeaza pozitia elementului cursor in functie de coordonatele mouse-ului
    cursor.style.left = `${e.clientX}px`; // coordonata X
    cursor.style.top = `${e.clientY}px`; // coordonata Y
});

// Functie care schimba culoarea cursorului ciclic pentru efect curcubeu
function animateColor() {
    hue = (hue + 1) % 360;

    cursor.style.backgroundColor = `hsl(${hue}, 20%, 30%)`;
    cursor.style.boxShadow = `0 0 15px hsl(${hue}, 20%, 30%)`;

    requestAnimationFrame(animateColor);
}

animateColor();
