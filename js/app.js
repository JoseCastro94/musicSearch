let carpetaSeleccionada = null;
let todosLosArchivos = [];
let audioActual = null;

document.getElementById('seleccionarCarpeta').addEventListener('click', async () => {
  try {
    carpetaSeleccionada = await window.showDirectoryPicker();
    todosLosArchivos = [];

    await obtenerTodosLosArchivos(carpetaSeleccionada, todosLosArchivos);

    document.getElementById("infoArchivos").innerHTML =
      `<i class="fa-solid fa-folder-open text-blue-500"></i> Archivos encontrados en total: <span class="font-semibold text-slate-900">${todosLosArchivos.length}</span>`;

    filtrarResultados();

  } catch (err) {
    console.error(err);
    alert('No se seleccionó ninguna carpeta.');
  }
});

// Buscar automáticamente al escribir
document.getElementById('textoBuscado').addEventListener('input', () => {
  filtrarResultados();
});

function filtrarResultados() {
  const texto = document.getElementById('textoBuscado').value.toLowerCase();
  const tabla = document.getElementById('resultados');
  tabla.innerHTML = '';

  if (!carpetaSeleccionada) {
    tabla.innerHTML = `<tr><td colspan="4" class="text-center text-gray-500 py-4">Seleccione una carpeta.</td></tr>`;
    return;
  }

  const coincidencias = todosLosArchivos.filter(a =>
    a.nombre.toLowerCase().includes(texto)
  );

  if (coincidencias.length === 0) {
    tabla.innerHTML = `<tr><td colspan="4" class="text-center text-gray-500 py-4">❌ No se encontraron coincidencias.</td></tr>`;
    return;
  }

  coincidencias.forEach((c, i) => {
    const esMusica = /\.(mp3|wav|ogg)$/i.test(c.nombre);

    const fila = document.createElement('tr');
    fila.className = "hover:bg-slate-50 transition";

    fila.innerHTML = `
      <td class="px-4 py-3 text-sm text-slate-600 border-b">${i + 1}</td>
      <td class="px-4 py-3 text-sm font-medium text-slate-900 border-b">${c.nombre}</td>
      <td class="px-4 py-3 text-sm text-slate-500 border-b break-all">${c.ruta}</td>

      <td class="px-4 py-3 text-sm text-slate-600 border-b flex items-center gap-3 whitespace-nowrap">
        ${esMusica ? `
          <button class='bg-emerald-500 text-white px-3 py-2 rounded-xl text-sm playBtn hover:bg-emerald-600 transition'><i class="fa-solid fa-play"></i></button>
          <button class='bg-rose-500 text-white px-3 py-2 rounded-xl text-sm stopBtn hover:bg-rose-600 transition'><i class="fa-solid fa-stop"></i></button>
        ` : ''}

        <button class="inline-flex items-center gap-2 text-blue-600 text-sm font-semibold openLink hover:text-blue-800 transition"><i class="fa-solid fa-arrow-up-right-from-square"></i> Abrir</button>
      </td>
    `;

    tabla.appendChild(fila);

    // -------------------------------
    //   BOTÓN PLAY
    // -------------------------------
    if (esMusica) {
      const playBtn = fila.querySelector('.playBtn');
      const stopBtn = fila.querySelector('.stopBtn');

      playBtn.addEventListener('click', async () => {
        if (audioActual) audioActual.pause();

        const archivo = await c.handle.getFile();
        const url = URL.createObjectURL(archivo);

        audioActual = new Audio(url);
        audioActual.play();
      });

      stopBtn.addEventListener('click', () => {
        if (audioActual) audioActual.pause();
      });
    }

    // -------------------------------
    //   BOTÓN ABRIR ARCHIVO
    // -------------------------------
    const linkBtn = fila.querySelector('.openLink');

    linkBtn.addEventListener('click', async () => {
      const archivo = await c.handle.getFile();
      const url = URL.createObjectURL(archivo);
      window.open(url, "_blank");
    });

  });
}

async function obtenerTodosLosArchivos(directorio, lista, rutaActual = '') {
  for await (const entrada of directorio.values()) {
    const rutaCompleta = `${rutaActual}/${entrada.name}`;

    if (entrada.kind === 'file') {
      lista.push({ nombre: entrada.name, ruta: rutaCompleta, handle: entrada });
    } else if (entrada.kind === 'directory') {
      await obtenerTodosLosArchivos(entrada, lista, rutaCompleta);
    }
  }
}
