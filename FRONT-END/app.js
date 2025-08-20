// app.js

const API_URL_CHOFERES = 'http://localhost/GestionRutas/index.php/drivers';
const API_URL_RUTAS = 'http://localhost/GestionRutas/index.php/routes';
const API_URL_PUNTOS = 'http://localhost/GestionRutas/index.php/stops';

document.addEventListener('DOMContentLoaded', () => {
    const contentArea = document.getElementById('mainContent');
    const menuLinks = document.querySelectorAll('#sidebarMenu .nav-link');
    
    // Mapeo de secciones para cargar el contenido de forma dinámica
    const sectionMap = {
        'inicio': '<p>Este es el panel de inicio. Puedes agregar estadísticas generales, notificaciones, etc.</p>',
        'rutas': 'rutas.html',
        'choferes': 'choferes.html'
    };

    menuLinks.forEach(link => {
        link.addEventListener('click', async (e) => {
            e.preventDefault();

            menuLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            const section = link.getAttribute('data-section');

            if (sectionMap[section]) {
                if (sectionMap[section].endsWith('.html')) {
                    try {
                        const response = await fetch(sectionMap[section]);
                        if (!response.ok) {
                            throw new Error('Error al cargar la sección.');
                        }
                        contentArea.innerHTML = await response.text();
                        
                        // Llama a la función de inicialización para la sección correspondiente
                        if (section === 'choferes') {
                            initDriversSection();
                        } else if (section === 'rutas') {
                            initRoutesSection();
                        }

                    } catch (error) {
                        console.error('Error:', error);
                        contentArea.innerHTML = '<p>Error al cargar la sección. Por favor, intenta de nuevo.</p>';
                    }
                } else {
                    contentArea.innerHTML = `<h2>${link.textContent.trim()}</h2>${sectionMap[section]}`;
                }
            } else {
                contentArea.innerHTML = '<p>Sección no encontrada.</p>';
            }
        });
    });

    /**
     * Inicializa la sección de gestión de choferes.
     */
    function initDriversSection() {
        const listaChoferes = document.getElementById('lista-choferes');
        const modal = new bootstrap.Modal(document.getElementById('modalChoferes'));
        const form = document.getElementById('form-choferes');
        const modalLabel = document.getElementById('modalLabel');
        const choferIdInput = document.getElementById('chofer-id');
        const choferNombreInput = document.getElementById('chofer-nombre');
        const choferTelefonoInput = document.getElementById('chofer-telefono');
        const btnAgregar = document.getElementById('btn-agregar-choferes');

        fetchDrivers();

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = choferIdInput.value;
            const nombre = choferNombreInput.value;
            const telefono = choferTelefonoInput.value;
            const data = { 'Nombre': nombre, 'Telefono': telefono };
            const method = id ? 'PUT' : 'POST';
            const url = id ? `${API_URL_CHOFERES}/${id}` : API_URL_CHOFERES;

            try {
                const response = await fetch(url, {
                    method: method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Error en la operación.');
                }
                modal.hide();
                form.reset();
                fetchDrivers();
                alert(`Chofer ${id ? 'actualizado' : 'agregado'} con éxito.`);
            } catch (error) {
                console.error('Error:', error);
                alert(`Hubo un error al procesar la solicitud: ${error.message}`);
            }
        });

        btnAgregar.addEventListener('click', () => {
            modalLabel.textContent = 'Agregar Chofer';
            choferIdInput.value = '';
            form.reset();
        });

        listaChoferes.addEventListener('click', (e) => {
            const target = e.target;
            const parent = target.closest('button');
            if (!parent) return;
            const id = parent.dataset.id;
            if (parent.classList.contains('btn-editar')) {
                const nombre = parent.dataset.nombre;
                const telefono = parent.dataset.telefono;
                modalLabel.textContent = 'Editar Chofer';
                choferIdInput.value = id;
                choferNombreInput.value = nombre;
                choferTelefonoInput.value = telefono;
                modal.show();
            } else if (parent.classList.contains('btn-eliminar')) {
                if (confirm('¿Estás seguro de que quieres eliminar este chofer?')) {
                    deleteDriver(id);
                }
            }
        });

        async function fetchDrivers() {
            try {
                const response = await fetch(API_URL_CHOFERES);
                if (!response.ok) {
                    throw new Error('Error al obtener los choferes.');
                }
                const drivers = await response.json();
                renderDrivers(drivers);
            } catch (error) {
                console.error('Error:', error);
                listaChoferes.innerHTML = `<tr><td colspan="4" class="text-center">No se pudieron cargar los datos.</td></tr>`;
            }
        }

        function renderDrivers(drivers) {
            listaChoferes.innerHTML = '';
            if (drivers.length === 0) {
                listaChoferes.innerHTML = `<tr><td colspan="4" class="text-center">No hay choferes registrados.</td></tr>`;
                return;
            }
            drivers.forEach(driver => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${driver.Id}</td>
                    <td>${driver.Nombre}</td>
                    <td>${driver.Telefono}</td>
                    <td>
                        <button class="btn btn-sm btn-info text-white me-2 btn-editar" data-id="${driver.Id}" data-nombre="${driver.Nombre}" data-telefono="${driver.Telefono}">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger btn-eliminar" data-id="${driver.Id}">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                `;
                listaChoferes.appendChild(row);
            });
        }

        async function deleteDriver(id) {
            try {
                const response = await fetch(`${API_URL_CHOFERES}/${id}`, { method: 'DELETE' });
                if (!response.ok) {
                    throw new Error('Error al eliminar el chofer.');
                }
                await response.json();
                fetchDrivers();
                alert('Chofer eliminado con éxito.');
            } catch (error) {
                console.error('Error:', error);
                alert('Hubo un error al eliminar el chofer.');
            }
        }
    }

    /**
     * Inicializa la sección de gestión de rutas.
     */
    function initRoutesSection() {
        const listaRutas = document.getElementById('lista-rutas');
        const modalRutas = new bootstrap.Modal(document.getElementById('modalRutas'));
        const formRutas = document.getElementById('form-rutas');
        const modalLabelRuta = document.getElementById('modalLabelRuta');
        const rutaIdInput = document.getElementById('ruta-id');
        const rutaNombreInput = document.getElementById('ruta-nombre');
        const rutaFechaInput = document.getElementById('ruta-fecha');
        const rutaChoferSelect = document.getElementById('ruta-chofer');

        const modalPuntos = new bootstrap.Modal(document.getElementById('modalPuntos'));
        const formPuntos = document.getElementById('form-puntos');
        const listaPuntos = document.getElementById('lista-puntos');
        const puntoRutaIdInput = document.getElementById('punto-ruta-id');
        const puntoDireccionInput = document.getElementById('punto-direccion');
        const puntoOrdenInput = document.getElementById('punto-orden');
        const puntoIdInput = document.getElementById('punto-id');
        const btnAddPunto = document.getElementById('btn-add-punto');


        fetchDriversForSelect();
        fetchRoutes();

        formRutas.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = rutaIdInput.value;
            const nombre = rutaNombreInput.value;
            const fecha = rutaFechaInput.value;
            const choferId = rutaChoferSelect.value;
            
            const data = { 'Nombre': nombre, 'Fecha': fecha, 'ChoferId': parseInt(choferId) };
            
            const method = id ? 'PUT' : 'POST';
            const url = id ? `${API_URL_RUTAS}/${id}` : API_URL_RUTAS;

            try {
                const response = await fetch(url, {
                    method: method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                
                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || 'Error en la operación.');
                }
                modalRutas.hide();
                formRutas.reset();
                fetchRoutes();
                alert(`Ruta ${id ? 'actualizada' : 'agregada'} con éxito.`);

            } catch (error) {
                console.error('Error:', error);
                alert(`Hubo un error al procesar la solicitud: ${error.message}`);
            }
        });
formPuntos.addEventListener('submit', async (e) => {
    e.preventDefault();
    const rutaId = puntoRutaIdInput.value;
    const puntoId = puntoIdInput.value;
    const direccion = puntoDireccionInput.value;
    const orden = puntoOrdenInput.value;

    const data = {
        'Direccion': direccion,
        'Orden': parseInt(orden),
        'Entregado': false // O el valor que corresponda
    };
    
    let url;
    let method;

    // Si existe un puntoId, es una actualización (PUT).
    // Si no, es una creación (POST) que requiere el rutaId en la URL.
    if (puntoId) {
        method = 'PUT';
        url = `${API_URL_PUNTOS}/${puntoId}`;
    } else {
        method = 'POST';
        // Aquí está la CORRECCIÓN clave:
        // Se construye la URL con el ID de la ruta para el POST.
        url = `${API_URL_RUTAS}/${rutaId}/stops`;
    }

    try {
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Error al procesar el punto de entrega.');
        }
        
        puntoDireccionInput.value = '';
        puntoOrdenInput.value = '';
        puntoIdInput.value = '';
        
        fetchPointsByRoute(rutaId);
        alert(`Punto de entrega ${puntoId ? 'actualizado' : 'agregado'} con éxito.`);
        
    } catch (error) {
        console.error('Error:', error);
        alert(`Hubo un error al procesar la solicitud: ${error.message}`);
    }
});


        document.getElementById('btn-agregar-ruta').addEventListener('click', () => {
            modalLabelRuta.textContent = 'Agregar Ruta';
            rutaIdInput.value = '';
            formRutas.reset();
        });

        listaRutas.addEventListener('click', (e) => {
            const target = e.target;
            const parent = target.closest('button');

            if (!parent) return;

            const id = parent.dataset.id;
            
            if (parent.classList.contains('btn-editar-ruta')) {
                const nombre = parent.dataset.nombre;
                const fecha = parent.dataset.fecha;
                const choferId = parent.dataset.choferid;
                modalLabelRuta.textContent = 'Editar Ruta';
                rutaIdInput.value = id;
                rutaNombreInput.value = nombre;
                rutaFechaInput.value = fecha;
                rutaChoferSelect.value = choferId;
                modalRutas.show();
            } else if (parent.classList.contains('btn-eliminar-ruta')) {
                if (confirm('¿Estás seguro de que quieres eliminar esta ruta?')) {
                    deleteRoute(id);
                }
            } else if (parent.classList.contains('btn-puntos')) {
                const rutaId = parent.dataset.id;
                puntoRutaIdInput.value = rutaId;
                modalPuntos.show();
                fetchPointsByRoute(rutaId);
            }
        });

        listaPuntos.addEventListener('click', (e) => {
            const target = e.target;
            const parent = target.closest('button');

            if (!parent) return;

            const id = parent.dataset.id;
            
            if (parent.classList.contains('btn-editar-punto')) {
                const direccion = parent.dataset.direccion;
                const orden = parent.dataset.orden;
                puntoIdInput.value = id;
                puntoDireccionInput.value = direccion;
                puntoOrdenInput.value = orden;
                btnAddPunto.textContent = "Actualizar Punto";

            } else if (parent.classList.contains('btn-eliminar-punto')) {
                if (confirm('¿Estás seguro de que quieres eliminar este punto de entrega?')) {
                    deletePoint(id);
                }
            }
        });

        async function fetchDriversForSelect() {
            try {
                const response = await fetch(API_URL_CHOFERES);
                if (!response.ok) {
                    throw new Error('Error al obtener los choferes.');
                }
                const drivers = await response.json();
                rutaChoferSelect.innerHTML = '';
                if (drivers.length > 0) {
                    drivers.forEach(driver => {
                        const option = document.createElement('option');
                        option.value = driver.Id;
                        option.textContent = driver.Nombre;
                        rutaChoferSelect.appendChild(option);
                    });
                } else {
                    rutaChoferSelect.innerHTML = `<option value="">No hay choferes disponibles</option>`;
                }
            } catch (error) {
                console.error('Error:', error);
                rutaChoferSelect.innerHTML = `<option value="">Error al cargar choferes</option>`;
            }
        }

        async function fetchRoutes() {
            try {
                const response = await fetch(API_URL_RUTAS);
                if (!response.ok) {
                    throw new Error('Error al obtener las rutas.');
                }
                const routes = await response.json();
                renderRoutes(routes);
            } catch (error) {
                console.error('Error:', error);
                listaRutas.innerHTML = `<tr><td colspan="6" class="text-center">No se pudieron cargar los datos.</td></tr>`;
            }
        }

        function renderRoutes(routes) {
            listaRutas.innerHTML = '';
            if (routes.length === 0) {
                listaRutas.innerHTML = `<tr><td colspan="6" class="text-center">No hay rutas registradas.</td></tr>`;
                return;
            }
            routes.forEach(route => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${route.Id}</td>
                    <td>${route.Nombre}</td>
                    <td>${route.Fecha}</td>
                    <td>${route.Chofer}</td>
                    <td>
                        <button class="btn btn-sm btn-secondary btn-puntos" data-id="${route.Id}">
                            <i class="bi bi-list"></i> Puntos
                        </button>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-info text-white me-2 btn-editar-ruta" data-id="${route.Id}" data-nombre="${route.Nombre}" data-fecha="${route.Fecha}" data-choferid="${route.ChoferId}">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger btn-eliminar-ruta" data-id="${route.Id}">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                `;
                listaRutas.appendChild(row);
            });
        }

        async function fetchPointsByRoute(rutaId) {
            try {
                const response = await fetch(`${API_URL_RUTAS}/${rutaId}/points`);
                if (!response.ok) {
                    throw new Error('Error al obtener los puntos de entrega.');
                }
                const points = await response.json();
                renderPoints(points);
            } catch (error) {
                console.error('Error:', error);
                listaPuntos.innerHTML = `<li class="list-group-item text-danger">No se pudieron cargar los puntos de entrega.</li>`;
            }
        }

        function renderPoints(points) {
            listaPuntos.innerHTML = '';
            if (points.length === 0) {
                listaPuntos.innerHTML = `<li class="list-group-item">No hay puntos de entrega registrados para esta ruta.</li>`;
                return;
            }

            points.sort((a, b) => a.Orden - b.Orden).forEach(point => {
                const li = document.createElement('li');
                li.className = 'list-group-item d-flex justify-content-between align-items-center';
                li.innerHTML = `
                    <span><strong>Orden ${point.Orden}:</strong> ${point.Direccion}</span>
                    <div>
                        <button class="btn btn-sm btn-info text-white me-2 btn-editar-punto" data-id="${point.Id}" data-direccion="${point.Direccion}" data-orden="${point.Orden}">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger btn-eliminar-punto" data-id="${point.Id}">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                `;
                listaPuntos.appendChild(li);
            });
        }

        async function deleteRoute(id) {
            try {
                const response = await fetch(`${API_URL_RUTAS}/${id}`, { method: 'DELETE' });
                if (!response.ok) {
                    throw new Error('Error al eliminar la ruta.');
                }
                await response.json();
                fetchRoutes();
                alert('Ruta eliminada con éxito.');
            } catch (error) {
                console.error('Error:', error);
                alert('Hubo un error al eliminar la ruta.');
            }
        }

        async function deletePoint(id) {
            try {
                const response = await fetch(`${API_URL_PUNTOS}/${id}`, { method: 'DELETE' });
                if (!response.ok) {
                    throw new Error('Error al eliminar el punto de entrega.');
                }
                await response.json();
                fetchPointsByRoute(puntoRutaIdInput.value);
                alert('Punto de entrega eliminado con éxito.');
            } catch (error) {
                console.error('Error:', error);
                alert('Hubo un error al eliminar el punto de entrega.');
            }
        }
    }
});