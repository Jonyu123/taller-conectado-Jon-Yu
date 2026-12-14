// Abre y cierra el menú de navegación en pantallas pequeñas.
const botonMenu = document.getElementById("boton-menu");
const menuPrincipal = document.getElementById("menu-principal");

if (botonMenu && menuPrincipal) {
  botonMenu.addEventListener("click", function () {
    const menuAbierto = botonMenu.getAttribute("aria-expanded") === "true";

    botonMenu.setAttribute("aria-expanded", String(!menuAbierto));
    menuPrincipal.classList.toggle("hidden", menuAbierto);
  });

  menuPrincipal.querySelectorAll("a").forEach(function (enlace) {
    enlace.addEventListener("click", function () {
      botonMenu.setAttribute("aria-expanded", "false");
      menuPrincipal.classList.add("hidden");
    });
  });
}