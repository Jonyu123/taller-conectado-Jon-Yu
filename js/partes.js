// Pega aquí los enlaces públicos de respuesta y del CSV publicado.
// No uses el enlace de edición de la hoja ni incluyas datos privados.
const URL_FORMULARIO_GOOGLE = "";
const URL_CSV_PUBLICADO = "";
const CSV_DE_EJEMPLO = "datos/partes_ejemplo.csv";

const codigoQr = document.getElementById("codigo-qr");
const enlaceFormulario = document.getElementById("enlace-formulario");
const avisoQr = document.getElementById("aviso-qr");
const estadoCarga = document.getElementById("estado-carga");
const tablaPartes = document.getElementById("tabla-partes");
const botonActualizar = document.getElementById("boton-actualizar");

const camposNecesarios = [
  "Marca temporal",
  "Código de operario",
  "Turno",
  "Máquina",
  "Pieza",
  "Piezas buenas",
  "Piezas defectuosas",
  "¿Ha habido incidencia?",
  "Descripción de la incidencia"
];

// Convierte una fecha dd/mm/aaaa en una fecha que JavaScript pueda ordenar.
function convertirFecha(texto) {
  const partes = texto.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);

  if (!partes) {
    return new Date(texto);
  }

  return new Date(
    Number(partes[3]),
    Number(partes[2]) - 1,
    Number(partes[1]),
    Number(partes[4] || 0),
    Number(partes[5] || 0),
    Number(partes[6] || 0)
  );
}

// Comprueba que el CSV tenga las columnas del formulario y cantidades válidas.
function prepararPartes(resultado) {
  if (resultado.errors.length > 0) {
    throw new Error("El CSV contiene filas que no se han podido leer correctamente.");
  }

  const encabezados = resultado.meta.fields || [];
  const faltaUnCampo = camposNecesarios.some(function (campo) {
    return encabezados.indexOf(campo) === -1;
  });

  if (faltaUnCampo) {
    throw new Error("Faltan columnas en el CSV. Comprueba los títulos de las preguntas del formulario.");
  }

  return resultado.data.map(function (fila) {
    const fechaTexto = String(fila["Marca temporal"] || "").trim();
    const operario = String(fila["Código de operario"] || "").trim();
    const turno = String(fila["Turno"] || "").trim();
    const maquina = String(fila["Máquina"] || "").trim();
    const pieza = String(fila["Pieza"] || "").trim();
    const textoBuenas = String(fila["Piezas buenas"] || "").trim();
    const textoDefectuosas = String(fila["Piezas defectuosas"] || "").trim();
    const buenas = Number(textoBuenas);
    const defectuosas = Number(textoDefectuosas);
    const fecha = fechaTexto === "" ? new Date(NaN) : convertirFecha(fechaTexto);
    const textoIncidencia = String(fila["¿Ha habido incidencia?"] || "").trim().toLocaleLowerCase("es");

    if (
      operario === "" ||
      turno === "" ||
      maquina === "" ||
      pieza === "" ||
      textoBuenas === "" ||
      textoDefectuosas === "" ||
      !Number.isInteger(buenas) ||
      buenas < 0 ||
      !Number.isInteger(defectuosas) ||
      defectuosas < 0 ||
      Number.isNaN(fecha.getTime()) ||
      !["sí", "si", "no"].includes(textoIncidencia)
    ) {
      throw new Error("Hay un dato obligatorio o un valor no válido en el CSV. Revisa las respuestas de la hoja.");
    }

    return {
      fechaTexto: fechaTexto,
      fecha: fecha,
      operario: operario,
      turno: turno,
      maquina: maquina,
      pieza: pieza,
      buenas: buenas,
      defectuosas: defectuosas,
      incidencia: textoIncidencia === "sí" || textoIncidencia === "si",
      descripcion: fila["Descripción de la incidencia"] || ""
    };
  });
}

// Muestra cada dato como texto para que el contenido del CSV no se interprete como HTML.
function mostrarPartes(partes) {
  const formatoNumero = new Intl.NumberFormat("es-ES");
  const totalBuenas = partes.reduce(function (total, parte) {
    return total + parte.buenas;
  }, 0);
  const totalDefectuosas = partes.reduce(function (total, parte) {
    return total + parte.defectuosas;
  }, 0);
  const totalPiezas = totalBuenas + totalDefectuosas;
  const porcentaje = totalPiezas === 0 ? 0 : (totalDefectuosas / totalPiezas) * 100;
  const totalIncidencias = partes.filter(function (parte) {
    return parte.incidencia;
  }).length;

  document.getElementById("total-buenas").textContent = formatoNumero.format(totalBuenas);
  document.getElementById("total-defectuosas").textContent = formatoNumero.format(totalDefectuosas);
  document.getElementById("porcentaje-defectuosas").textContent = formatoNumero.format(porcentaje) + " %";
  document.getElementById("total-incidencias").textContent = formatoNumero.format(totalIncidencias);
  tablaPartes.textContent = "";

  partes
    .slice()
    .sort(function (primero, segundo) {
      return segundo.fecha - primero.fecha;
    })
    .slice(0, 20)
    .forEach(function (parte) {
      const fila = document.createElement("tr");
      fila.className = parte.incidencia ? "bg-orange-100" : "bg-white";
      const valores = [
        parte.fechaTexto,
        parte.operario,
        parte.turno,
        parte.maquina,
        parte.pieza,
        formatoNumero.format(parte.buenas),
        formatoNumero.format(parte.defectuosas),
        parte.incidencia ? "Sí" : "No",
        parte.descripcion || "—"
      ];

      valores.forEach(function (valor) {
        const celda = document.createElement("td");
        celda.className = "px-3 py-3 align-top";
        celda.textContent = valor;
        fila.append(celda);
      });

      tablaPartes.append(fila);
    });

  if (partes.length === 0) {
    const filaVacia = document.createElement("tr");
    const celdaVacia = document.createElement("td");
    celdaVacia.className = "px-3 py-4 text-slate-600";
    celdaVacia.colSpan = 9;
    celdaVacia.textContent = "Todavía no hay partes para mostrar.";
    filaVacia.append(celdaVacia);
    tablaPartes.append(filaVacia);
  }
}

function mostrarError(mensaje) {
  estadoCarga.className = "mt-3 rounded-lg bg-red-100 p-4 text-red-900";
  estadoCarga.textContent = mensaje;
  document.getElementById("total-buenas").textContent = "—";
  document.getElementById("total-defectuosas").textContent = "—";
  document.getElementById("porcentaje-defectuosas").textContent = "—";
  document.getElementById("total-incidencias").textContent = "—";
  tablaPartes.textContent = "";
  const fila = document.createElement("tr");
  const celda = document.createElement("td");
  celda.className = "px-3 py-4 text-red-800";
  celda.colSpan = 9;
  celda.textContent = "No se han podido cargar los partes.";
  fila.append(celda);
  tablaPartes.append(fila);
}

function cargarPartes() {
  if (typeof Papa === "undefined") {
    mostrarError("No se pudo cargar la herramienta para leer el CSV. Comprueba tu conexión a Internet.");
    return;
  }

  const usarDatosDeEjemplo = URL_CSV_PUBLICADO.trim() === "";
  const urlCsv = usarDatosDeEjemplo ? CSV_DE_EJEMPLO : URL_CSV_PUBLICADO;
  estadoCarga.className = "mt-3 rounded-lg bg-blue-50 p-4 text-blue-900";
  estadoCarga.textContent = usarDatosDeEjemplo ? "Cargando los datos de ejemplo..." : "Consultando la hoja publicada...";
  botonActualizar.disabled = true;

  Papa.parse(urlCsv, {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete: function (resultado) {
      try {
        const partes = prepararPartes(resultado);
        mostrarPartes(partes);
        estadoCarga.className = usarDatosDeEjemplo
          ? "mt-3 rounded-lg bg-amber-100 p-4 text-amber-950"
          : "mt-3 rounded-lg bg-green-100 p-4 text-green-900";
        estadoCarga.textContent = usarDatosDeEjemplo
          ? "Demostración: se muestran datos de ejemplo, no respuestas actuales. Publica la hoja como CSV y configura su enlace para conectar los datos reales."
          : "Datos cargados desde la hoja publicada. Pulsa «Actualizar» para consultar las respuestas más recientes.";
      } catch (error) {
        mostrarError(error.message);
      } finally {
        botonActualizar.disabled = false;
      }
    },
    error: function () {
      mostrarError("No se pudo cargar el CSV. Comprueba que el enlace publicado sea correcto y que tengas conexión a Internet.");
      botonActualizar.disabled = false;
    }
  });
}

function prepararCodigoQr() {
  if (URL_FORMULARIO_GOOGLE.trim() === "") {
    codigoQr.textContent = "Falta configurar el enlace del formulario.";
    avisoQr.textContent = "Pega el enlace público de Google Forms en js/partes.js para generar el QR.";
    return;
  }

  if (typeof QRCode === "undefined") {
    codigoQr.textContent = "No se pudo cargar la herramienta para crear el QR.";
    avisoQr.textContent = "Comprueba tu conexión a Internet e inténtalo de nuevo.";
    return;
  }

  codigoQr.textContent = "";
  new QRCode(codigoQr, {
    text: URL_FORMULARIO_GOOGLE,
    width: 240,
    height: 240,
    correctLevel: QRCode.CorrectLevel.M
  });
  enlaceFormulario.href = URL_FORMULARIO_GOOGLE;
  enlaceFormulario.classList.remove("hidden");
}

prepararCodigoQr();
botonActualizar.addEventListener("click", cargarPartes);
cargarPartes();
