// Lee el inventario CSV y crea una tarjeta para cada máquina.
const listaMaquinas = document.getElementById("lista-maquinas");

Papa.parse("datos/maquinas.csv", {
  download: true,
  header: true,
  skipEmptyLines: true,
  complete: function (resultado) {
    listaMaquinas.textContent = "";

    resultado.data.forEach(function (maquina) {
      const tarjeta = document.createElement("article");
      tarjeta.className = "rounded-lg border border-slate-300 bg-white p-5";

      const codigo = document.createElement("p");
      codigo.className = "text-sm font-bold uppercase tracking-wider text-amber-700";
      codigo.textContent = maquina.codigo;

      const nombre = document.createElement("h2");
      nombre.className = "mt-2 text-xl font-bold text-slate-900";
      nombre.textContent = maquina.nombre;

      const detalles = document.createElement("p");
      detalles.className = "mt-3 text-sm leading-relaxed text-slate-600";
      detalles.textContent = "Sección: " + maquina.seccion + " · Tipo: " + maquina.tipo + " · Año: " + maquina.anio_adquisicion + " · Turnos: " + maquina.turnos;

      tarjeta.append(codigo, nombre, detalles);

      if (maquina.codigo === "TC-02" || maquina.codigo === "CM-02") {
        const aviso = document.createElement("p");
        aviso.className = "mt-4 inline-block rounded bg-teal-100 px-3 py-1 text-sm font-semibold text-teal-900";
        aviso.textContent = "Sensores en la prueba piloto";
        tarjeta.append(aviso);
      }

      listaMaquinas.append(tarjeta);
    });
  },
  error: function () {
    listaMaquinas.textContent = "No se pudo cargar el inventario. Comprueba la conexión e inténtalo de nuevo.";
  }
});