// ==========================================
// 1. INVENTARIO MAESTRO Y BASE DE DATOS
// ==========================================
const misMateriales = [
    { nombre: 'Vinil para Globo Colores', precio: 3.39 },
    { nombre: 'Toppers Dia de la Madre', precio: 0.4708 },
    { nombre: 'Papel Leche Rojo', precio: 0.3359 },
    { nombre: 'Limpiapipas', precio: 0.0339 },
    { nombre: 'Diamante para rosa', precio: 0.0439 },
    { nombre: 'Polvo de hadas', precio: 0.0565 },
    { nombre: 'Carteras Flowers Pequeña', precio: 2.825 },
    { nombre: 'Carteras Flowers Grande', precio: 3.39 },
    { nombre: 'Mariposas', precio: 0.1600 },
    { nombre: 'Rollos cinta satinada', precio: 0.0028 },
    { nombre: 'Licenciado Mom', precio: 0.452 },
    { nombre: 'Coreanos', precio: 0.2881 },
    { nombre: 'Kitty morado', precio: 10.17 },
    { nombre: 'Alfiler perlado', precio: 0.0904 },
    { nombre: 'Rellenos para globo', precio: 0.2744 },
    { nombre: 'Cajas circulares', precio: 6.215 },
    { nombre: 'Lluvias artificiales', precio: 0.2034 },
    { nombre: 'Paliglobo Grueso', precio: 0.226 },
    { nombre: 'Paliglobo Delgado', precio: 0.113 },
    { nombre: 'Vinil Mom Globo', precio: 2.825 },
    { nombre: 'Vinil Mom Día de la Madre', precio: 3.39 },
    { nombre: 'Caja de trupan mamá', precio: 3.0133 },
    { nombre: 'Tarjeteros mamá, amor, padre', precio: 0.1883 },
    { nombre: 'Corona de metal surtido', precio: 2.825 },
    { nombre: 'Kitty economica', precio: 10.17 },
    { nombre: 'Caja de tazas', precio: 2.825 },
    { nombre: 'Kitty llavero', precio: 11.3 },
    { nombre: 'Osos dia madre', precio: 10.735 },
    { nombre: 'Pistilos', precio: 0.0678 },
    { nombre: 'Mariposas 3D', precio: 0.1883 },
    { nombre: 'Ositos llavero', precio: 7.1529 },
    { nombre: 'Conejos llavero', precio: 7.1529 },
    { nombre: 'Pareja conejo (foto)', precio: 19.21 },
    { nombre: 'Lotso 22cm', precio: 13.56 },
    { nombre: 'Cartera cadena', precio: 2.825 },
    { nombre: 'Globo burbuja # 24', precio: 0.565 },
    { nombre: 'Portatarjetero metal', precio: 0.565 },
    { nombre: 'Chocolatero (Docena)', precio: 0.6591 },
    { nombre: 'Vinil', precio: 2.825 },
    { nombre: 'Margaritas ', precio: 0.452 },
    { nombre: 'Globos #10 Mom', precio: 0.2825 },
    { nombre: 'Cinta Satinada', precio: 0.0030 },
    { nombre: 'Papel Coreano', precio: 0.4237 },
    { nombre: 'Peluche Lotso', precio: 20.34 },
    { nombre: 'Coronitas', precio: 3.39 },
    { nombre: 'Silicona', precio: 0.3129 },
    { nombre: 'Brochetas 35cm', precio: 0.0452 },
    { nombre: 'Brochetas 30cm', precio: 0.0263 },
    { nombre: 'Cinta Floral', precio: 0.0015 },
    { nombre: 'Doble Contacto', precio: 0.0029 },
    { nombre: 'Papel Leche', precio: 0.0113 },
    { nombre: 'Frasco Alfiler', precio: 0.113 },
    { nombre: 'Bolsa Perlas', precio: 0.0452 }
];

// Variables globales cargadas desde LocalStorage
let dbFlores = [];
let dbArreglos = [];

let temporalFlor = [];
let temporalArreglo = [];
let temporalAdicionalesS3 = [];
let costoBaseArregloS3 = 0;

// Al cargar la página
window.onload = function() {
    cargarDatosDeStorage();
    llenarSelect(misMateriales, 'inventarioS1');
    llenarSelect(misMateriales, 'inventarioS2');
    sincronizarInterfaz();
};

function cargarDatosDeStorage() {
    dbFlores = JSON.parse(localStorage.getItem("misFlores")) || [];
    dbArreglos = JSON.parse(localStorage.getItem("misArreglos")) || [];
}

function mostrarSeccion(idSeccion) {
    document.querySelectorAll('.seccion').forEach(div => div.style.display = 'none');
    document.getElementById(idSeccion).style.display = 'block';
    
    document.querySelectorAll('.menu button').forEach(btn => btn.classList.remove('activo'));
    let numeroSeccion = idSeccion.split('-')[1];
    let btnActivo = document.getElementById('btn-sec-' + numeroSeccion);
    if(btnActivo) btnActivo.classList.add('activo');

    // CRUCIAL: Recargar datos y sincronizar al cambiar de pestaña
    cargarDatosDeStorage();
    sincronizarInterfaz();
}

function llenarSelect(listaArray, idSelect) {
    let selector = document.getElementById(idSelect);
    if(!selector) return;
    selector.innerHTML = "";
    listaArray.forEach(item => {
        let op = document.createElement("option");
        op.value = item.precio;
        op.text = `${item.nombre} (S/ ${item.precio.toFixed(4)})`;
        selector.appendChild(op);
    });
}

function filtrarMateriales(idInput, idSelect) {
    let texto = document.getElementById(idInput).value.toLowerCase();
    let filtrados = misMateriales.filter(mat => mat.nombre.toLowerCase().includes(texto));
    llenarSelect(filtrados, idSelect);
}

// ==========================================
// FUNCIÓN MAESTRA DE SINCRONIZACIÓN
// ==========================================
function sincronizarInterfaz() {
    // 1. Lista para borrar (Sección 1)
    let divListaFlores = document.getElementById("listaFloresExistentes");
    let contadorFlores = document.getElementById("contadorFlores");
    
    if(divListaFlores) {
        divListaFlores.innerHTML = "";
        if(contadorFlores) contadorFlores.innerText = dbFlores.length;

        if(dbFlores.length === 0) {
            divListaFlores.innerHTML = "<p style='text-align:center; padding: 20px; color: #94A3B8;'>No hay flores creadas aún.</p>";
        } else {
            dbFlores.forEach((flor, index) => {
                let div = document.createElement("div");
                div.className = "item-borrar";
                div.innerHTML = `
                    <span>🌸 <strong>${flor.nombre}</strong> <br> <small>Costo: S/ ${flor.costo.toFixed(2)}</small></span>
                    <button class="btn-eliminar" onclick="eliminarFlor(${index})">Eliminar</button>`;
                divListaFlores.appendChild(div);
            });
        }
    }

    // 2. Select de Flores (Sección 2)
    let selectFlores = document.getElementById("listaFloresGuardadas");
    if(selectFlores) {
        selectFlores.innerHTML = '<option value="0">-- Selecciona una flor --</option>';
        dbFlores.forEach(flor => {
            let op = document.createElement("option");
            op.value = flor.costo;
            op.text = `${flor.nombre} (S/ ${flor.costo.toFixed(2)})`;
            selectFlores.appendChild(op);
        });
    }

    // 3. Select de Arreglos (Sección 3)
    let selectArreglos = document.getElementById("listaArreglosGuardados");
    if(selectArreglos) {
        selectArreglos.innerHTML = "<option value='0'>-- Selecciona un arreglo base --</option>";
        dbArreglos.forEach(arr => {
            let op = document.createElement("option");
            op.value = arr.costoTotal;
            op.text = `${arr.nombre} (S/ ${arr.costoTotal.toFixed(2)})`;
            selectArreglos.appendChild(op);
        });
    }

    // 4. Catálogo (Sección 4)
    let contCatalogo = document.getElementById("contenedorCatalogo");
    if(contCatalogo) {
        contCatalogo.innerHTML = dbArreglos.length === 0 ? "<p style='text-align:center; padding: 20px; color: #94A3B8;'>No hay arreglos guardados.</p>" : "";
        dbArreglos.forEach((arr, index) => {
            contCatalogo.innerHTML += `
                <div class="tarjeta-catalogo">
                    <div>
                        <h3>💐 ${arr.nombre}</h3>
                        <p>S/ ${arr.costoTotal.toFixed(2)}</p>
                    </div>
                    <button class="btn-eliminar" onclick="borrarArreglo(${index})">🗑️ Borrar</button>
                </div>`;
        });
    }
}

// ==========================================
// SECCIÓN 1: FLORES
// ==========================================
function agregarMaterialAFlor() {
    let select = document.getElementById("inventarioS1");
    let cant = parseFloat(document.getElementById("cantidadS1").value) || 1;
    if(!select.value) return;

    temporalFlor.push({
        nombre: select.options[select.selectedIndex].text.split(" (")[0],
        subtotal: parseFloat(select.value) * cant,
        cantidad: cant
    });
    renderizarFlorTemporal();
}

function renderizarFlorTemporal() {
    let lista = document.getElementById("listaTemporalFlor");
    let txtTotal = document.getElementById("totalTemporalFlor");
    if(!lista) return;

    lista.innerHTML = "";
    let suma = 0;
    temporalFlor.forEach((item, index) => {
        suma += item.subtotal;
        lista.innerHTML += `<li><span>${item.cantidad}x ${item.nombre}</span> <span>S/ ${item.subtotal.toFixed(2)} <button class="btn-eliminar" style="margin-left:10px; padding: 2px 6px;" onclick="eliminarMaterialTemporalFlor(${index})">X</button></span></li>`;
    });
    if(txtTotal) txtTotal.textContent = "S/ " + suma.toFixed(2);
}

function eliminarMaterialTemporalFlor(index) {
    temporalFlor.splice(index, 1);
    renderizarFlorTemporal();
}

function guardarFlor() {
    let nombreInput = document.getElementById("nombreNuevaFlor");
    let nombre = nombreInput.value.trim();
    if(!nombre || temporalFlor.length === 0) return alert("Nombre de flor vacío o sin materiales.");
    
    let costo = temporalFlor.reduce((acc, item) => acc + item.subtotal, 0);
    dbFlores.push({ nombre: nombre, costo: costo });
    localStorage.setItem("misFlores", JSON.stringify(dbFlores));
    
    alert("¡Flor guardada!");
    temporalFlor = [];
    nombreInput.value = "";
    renderizarFlorTemporal();
    sincronizarInterfaz(); 
}

function eliminarFlor(index) {
    if(confirm(`¿Eliminar "${dbFlores[index].nombre}"?`)) {
        dbFlores.splice(index, 1);
        localStorage.setItem("misFlores", JSON.stringify(dbFlores));
        sincronizarInterfaz();
    }
}

// ==========================================
// SECCIÓN 2: ARREGLOS
// ==========================================
function agregarFlorAArreglo() {
    let select = document.getElementById("listaFloresGuardadas");
    if(select.value == "0") return alert("Selecciona una flor.");
    let cant = parseFloat(document.getElementById("cantidadFlorS2").value) || 1;
    
    temporalArreglo.push({
        nombre: select.options[select.selectedIndex].text.split(" (")[0],
        subtotal: parseFloat(select.value) * cant,
        cantidad: cant
    });
    renderizarArregloTemporal();
}

function agregarMaterialAArreglo() {
    let select = document.getElementById("inventarioS2");
    let cant = parseFloat(document.getElementById("cantidadMatS2").value) || 1;
    
    temporalArreglo.push({
        nombre: select.options[select.selectedIndex].text.split(" (")[0],
        subtotal: parseFloat(select.value) * cant,
        cantidad: cant
    });
    renderizarArregloTemporal();
}

function renderizarArregloTemporal() {
    let lista = document.getElementById("listaTemporalArreglo");
    let txtTotal = document.getElementById("totalTemporalArreglo");
    if(!lista) return;

    lista.innerHTML = "";
    let sumaMateriales = temporalArreglo.reduce((acc, item) => acc + item.subtotal, 0);
    let manoObra = parseFloat(document.getElementById("manoObraArreglo").value) || 0;
    
    temporalArreglo.forEach((item, index) => {
        lista.innerHTML += `<li><span>${item.cantidad}x ${item.nombre}</span> <span>S/ ${item.subtotal.toFixed(2)} <button class="btn-eliminar" style="margin-left:10px; padding: 2px 6px;" onclick="temporalArreglo.splice(${index},1); renderizarArregloTemporal()">X</button></span></li>`;
    });
    if(txtTotal) txtTotal.textContent = "S/ " + (sumaMateriales + manoObra).toFixed(2);
}

function guardarArreglo() {
    let nombreInput = document.getElementById("nombreArreglo");
    let nombre = nombreInput.value.trim();
    if(!nombre || temporalArreglo.length === 0) return alert("Faltan datos.");
    
    let manoObra = parseFloat(document.getElementById("manoObraArreglo").value) || 0;
    let total = temporalArreglo.reduce((acc, item) => acc + item.subtotal, 0) + manoObra;

    dbArreglos.push({ nombre: nombre, costoTotal: total });
    localStorage.setItem("misArreglos", JSON.stringify(dbArreglos));
    
    alert("¡Arreglo guardado!");
    temporalArreglo = [];
    nombreInput.value = "";
    document.getElementById("manoObraArreglo").value = "0";
    renderizarArregloTemporal();
    sincronizarInterfaz(); 
}

// ==========================================
// SECCIÓN 3: COTIZADOR
// ==========================================
function seleccionarArregloBase() {
    let select = document.getElementById("listaArreglosGuardados");
    costoBaseArregloS3 = parseFloat(select.value) || 0;
    document.getElementById("infoArregloBase").style.display = costoBaseArregloS3 > 0 ? "inline-block" : "none";
    document.getElementById("costoBaseS3").textContent = "S/ " + costoBaseArregloS3.toFixed(2);
    renderizarAdicionalesS3();
}

function agregarDetalleCustom() {
    if(costoBaseArregloS3 === 0) return alert("Selecciona un arreglo base.");
    let n = document.getElementById("nombreCustom").value || "Extra";
    let p = parseFloat(document.getElementById("precioCustom").value) || 0;
    let c = parseFloat(document.getElementById("cantCustom").value) || 1;
    
    temporalAdicionalesS3.push({ nombre: n, subtotal: p * c, cantidad: c });
    renderizarAdicionalesS3();
}

function renderizarAdicionalesS3() {
    let lista = document.getElementById("listaAdicionalesS3");
    let txtTotal = document.getElementById("precioFinalS3");
    if(!lista) return;

    lista.innerHTML = "";
    let sumaExtras = temporalAdicionalesS3.reduce((acc, item) => acc + item.subtotal, 0);
    
    temporalAdicionalesS3.forEach((item, index) => {
        lista.innerHTML += `<li><span>${item.cantidad}x ${item.nombre}</span> <span>S/ ${item.subtotal.toFixed(2)} <button class="btn-eliminar" style="margin-left:10px; padding: 2px 6px;" onclick="temporalAdicionalesS3.splice(${index},1); renderizarAdicionalesS3()">X</button></span></li>`;
    });
    if(txtTotal) txtTotal.textContent = "S/ " + (costoBaseArregloS3 + sumaExtras).toFixed(2);
}

// ==========================================
// SECCIÓN 4: CATÁLOGO
// ==========================================
function borrarArreglo(index) {
    if(confirm("¿Eliminar del catálogo?")) {
        dbArreglos.splice(index, 1);
        localStorage.setItem("misArreglos", JSON.stringify(dbArreglos));
        sincronizarInterfaz(); 
    }
}
