/**
 * TechShop - Lógica del Frontend (Especialidad Programación)
 * Manejo del estado del carrito, persistencia en LocalStorage y renderizado dinámico.
 */

// Estado global: Recupera datos guardados o inicializa un array vacío
let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

// Elementos del DOM
const contenedorProductos = document.getElementById('contenedor-productos');
const sidebar = document.getElementById('carrito-sidebar');
const btnCarrito = document.getElementById('btn-carrito');
const btnCerrar = document.getElementById('btn-cerrar');
const btnPagar = document.getElementById('btn-pagar');

/**
 * 1. CONSUMO DE API ASÍNCRONA
 * Conecta con el backend de Flask para traer la lista de productos
 */
async function cargarProductos() {
    try {
        // Consumimos el endpoint generado en app.py en lugar del archivo JSON estático
        const respuesta = await fetch('/api/productos');
        if (!respuesta.ok) throw new Error('Error en la respuesta del servidor');
        
        const productos = await respuesta.json();
        renderizarProductos(productos);
    } catch (error) {
        console.error("Error al cargar los productos:", error);
        if (contenedorProductos) {
            contenedorProductos.innerHTML = `<p style="color: red; grid-column: 1/-1;">
                No se pudieron cargar los productos. Inténtalo más tarde.
            </p>`;
        }
    }
}

/**
 * 2. RENDERIZADO DEL CATÁLOGO
 * Crea las tarjetas de producto dinámicamente inyectando HTML semántico
 */
function renderizarProductos(productos) {
    if (!contenedorProductos) return;
    contenedorProductos.innerHTML = '';
    
    productos.forEach(prod => {
        const div = document.createElement('div');
        div.classList.add('card');
        div.innerHTML = `
            <img src="${prod.imagen}" alt="${prod.nombre}" loading="lazy">
            <h3>${prod.nombre}</h3>
            <p class="precio">$${prod.precio.toLocaleString('es-CL')}</p>
            <button onclick="agregarAlCarrito(${prod.id}, '${prod.nombre}', ${prod.precio})">
                Agregar al Carrito
            </button>
        `;
        contenedorProductos.appendChild(div);
    });
}

/**
 * 3. CONTROLADOR DEL CARRITO
 * Agrega productos manejando las cantidades de forma reactiva
 */
window.agregarAlCarrito = (id, nombre, precio) => {
    const existe = carrito.find(item => item.id === id);
    if (existe) {
        existe.cantidad++;
    } else {
        carrito.push({ id, nombre, precio, cantidad: 1 });
    }
    actualizarCarrito();
};

window.eliminarDelCarrito = (id) => {
    carrito = carrito.filter(item => item.id !== id);
    actualizarCarrito();
};

function actualizarCarrito() {
    // Sincroniza el estado del carrito con LocalStorage para evitar pérdida de datos
    localStorage.setItem('carrito', JSON.stringify(carrito));
    renderizarCarrito();
}

/**
 * 4. RENDERIZADO DEL SIDEBAR DEL CARRITO
 * Actualiza la lista desplegable, los contadores numéricos y los totales monetarios
 */
function renderizarCarrito() {
    const contenedorItems = document.getElementById('items-carrito');
    if (!contenedorItems) return;
    
    contenedorItems.innerHTML = '';
    let total = 0;
    let cuentaTotal = 0;

    carrito.forEach(item => {
        total += item.precio * item.cantidad;
        cuentaTotal += item.cantidad;

        const div = document.createElement('div');
        div.classList.add('item-en-carrito');
        div.innerHTML = `
            <div>
                <h4>${item.nombre}</h4>
                <p>${item.cantidad} x $${item.precio.toLocaleString('es-CL')}</p>
            </div>
            <button onclick="eliminarDelCarrito(${item.id})" aria-label="Eliminar producto">❌</button>
        `;
        contenedorItems.appendChild(div);
    });

    // Actualiza valores en la interfaz usando formato de moneda chilena
    document.getElementById('total-precio').innerText = total.toLocaleString('es-CL');
    document.getElementById('cuenta-carrito').innerText = cuentaTotal;
}

/**
 * 5. ESCUCHADORES DE EVENTOS (INTERACCIÓN INTERFAZ)
 */
if (btnCarrito) {
    btnCarrito.addEventListener('click', () => sidebar.classList.remove('carrito-hidden'));
}

if (btnCerrar) {
    btnCerrar.addEventListener('click', () => sidebar.classList.add('carrito-hidden'));
}

if (btnPagar) {
    btnPagar.addEventListener('click', () => {
        if (carrito.length === 0) {
            alert("Tu carrito está vacío.");
            return;
        }
        
        // Simulación de checkout integrada
        alert("🎉 ¡Simulación de compra exitosa! Tu orden ha sido procesada en el sistema.");
        carrito = [];
        actualizarCarrito();
        sidebar.classList.add('carrito-hidden');
    });
}

// Inicialización de la aplicación una vez cargado el script
cargarProductos();
if (carrito.length > 0) {
    renderizarCarrito();
}