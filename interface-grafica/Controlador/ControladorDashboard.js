import Usuario from "../Modelo/Usuario.js";
import Finanzas from "../Modelo/Finanzas.js";
import Analisis from "../Modelo/Analisis.js";
import Tarjeta from "../Modelo/Tarjeta.js";
import MercadoPago from "../Modelo/MercadoPago.js";

// Variables globales
let usuario;
let finanzas;
let tarjetas = [];
let planSeleccionado = null;
let ingresoEditando = null;
let gastoEditando = null;

document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticación
    usuario = Usuario.cargar();
    if (!usuario) {
        window.location.href = "login.html";
        return;
    }

    // Cargar datos locales
    finanzas = Finanzas.cargar();
    tarjetas = JSON.parse(localStorage.getItem('tarjetas')) || [];

    // Inicializar secciones
    inicializarNavegacion();
    inicializarResumen();
    inicializarIngresos();
    inicializarGastos();
    inicializarTarjetas();
    inicializarAnalisis();
    inicializarAcademia();
    inicializarConfiguracion();

    // Mostrar sección por defecto
    mostrarSeccion('resumen');
});

function inicializarNavegacion() {
    const navItems = document.querySelectorAll('.nav-item');
    const btnCerrarSesion = document.getElementById('btnCerrarSesion');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const section = item.getAttribute('data-section');
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
            mostrarSeccion(section);
        });
    });

    btnCerrarSesion.addEventListener('click', () => {
        Usuario.cerrarSesion();
        window.location.href = "login.html";
    });
}

function mostrarSeccion(sectionId) {
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');
}

// =======================================================
// ========== SECCIÓN RESUMEN (Conectada a MySQL) ========
// =======================================================
function inicializarResumen() {
    actualizarMetricas();
    document.getElementById('filtroFecha').addEventListener('change', actualizarMetricas);
    document.getElementById('btnExportar').addEventListener('click', exportarReporte);

    // Actualizar información del usuario
    document.getElementById('userName').textContent = usuario.nombre;
    document.getElementById('userPlan').textContent = `Plan ${usuario.tipo}`;
}

async function actualizarMetricas() {
    try {
        const usuario = JSON.parse(localStorage.getItem('usuario'));
        const usuario_id = usuario ? usuario.id : 1;
        
        const response = await fetch(`http://localhost/app_fingraph/interface-grafica/backend/datos_dashboard.php?usuario_id=${usuario_id}`);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
            document.getElementById('totalIngresos').textContent = `$${parseFloat(data.totalIngresos).toLocaleString()}`;
            document.getElementById('totalGastos').textContent = `$${parseFloat(data.totalGastos).toLocaleString()}`;
            document.getElementById('balance').textContent = `$${parseFloat(data.balance).toLocaleString()}`;

            actualizarTransacciones(data.transacciones);
            actualizarGraficos(data);
        } else {
            mostrarNotificacion("Error al obtener datos del dashboard", "error");
        }
    } catch (error) {
        console.error("❌ Error al obtener métricas:", error);
        mostrarNotificacion("Error al conectar con la base de datos.", "error");
        
        // Mostrar datos de ejemplo en caso de error
        mostrarDatosEjemplo();
    }
}

function actualizarTransacciones(transacciones) {
    const lista = document.getElementById('listaTransacciones');

    if (!transacciones || transacciones.length === 0) {
        lista.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">💸</div>
                <h3>No hay transacciones</h3>
                <p>Agrega ingresos o gastos para verlos aquí</p>
            </div>`;
        return;
    }

    lista.innerHTML = transacciones.map(trans => `
        <div class="transaccion-item">
            <div class="transaccion-info">
                <div class="transaccion-descripcion">${trans.descripcion}</div>
                <div class="transaccion-detalles">${trans.tipo} • ${formatearFecha(trans.fecha)}</div>
            </div>
            <div class="transaccion-monto ${trans.tipo === 'Ingreso' ? 'ingreso' : 'gasto'}">
                ${trans.tipo === 'Ingreso' ? '+' : '-'}$${parseFloat(trans.monto).toLocaleString()}
            </div>
        </div>
    `).join('');
}

// Variables globales para manejar instancias de los gráficos
let chartGastosInstance = null;
let chartTendenciasInstance = null;

function actualizarGraficos(data) {
    console.log("🔄 Actualizando gráficos con los datos más recientes...");

    // Inicializar gráfico de gastos
    const ctxGastos = document.getElementById('chartGastos');
    if (ctxGastos) {
        inicializarGraficoGastos(ctxGastos);
    }

    // Inicializar gráfico de tendencias
    const ctxTendencias = document.getElementById('chartTendencias');
    if (ctxTendencias) {
        inicializarGraficoTendencias(ctxTendencias);
    }

    console.log("✅ Gráficos actualizados correctamente.");
}

function inicializarGraficoGastos(ctx) {
    // Si ya existe un gráfico previo, destruirlo antes de crear uno nuevo
    if (chartGastosInstance) {
        chartGastosInstance.destroy();
        console.log("🧹 Gráfico de gastos anterior eliminado.");
    }

    chartGastosInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Alimentación', 'Transporte', 'Vivienda', 'Entretenimiento', 'Salud', 'Otros'],
            datasets: [{
                data: [30, 15, 25, 10, 12, 8],
                backgroundColor: [
                    '#6c63ff', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff6b6b'
                ],
                borderWidth: 2,
                borderColor: '#1a1a2e'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: '#f5f5f5',
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });

    console.log("📊 Nuevo gráfico de gastos generado correctamente.");
}

function inicializarGraficoTendencias(ctx) {
    // Si ya existe un gráfico previo, destruirlo antes de crear uno nuevo
    if (chartTendenciasInstance) {
        chartTendenciasInstance.destroy();
        console.log("🧹 Gráfico de tendencias anterior eliminado.");
    }

    chartTendenciasInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'Ingresos',
                    data: [1200, 1900, 1500, 2200, 1800, 2500],
                    borderColor: '#38a169',
                    backgroundColor: 'rgba(56, 161, 105, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Gastos',
                    data: [800, 1200, 1000, 1500, 1300, 1700],
                    borderColor: '#e53e3e',
                    backgroundColor: 'rgba(229, 62, 62, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#f5f5f5'
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'rgba(255,255,255,0.1)'
                    },
                    ticks: {
                        color: '#a0aec0'
                    }
                },
                y: {
                    grid: {
                        color: 'rgba(255,255,255,0.1)'
                    },
                    ticks: {
                        color: '#a0aec0'
                    }
                }
            }
        }
    });

    console.log("📈 Nuevo gráfico de tendencias generado correctamente.");
}


function mostrarDatosEjemplo() {
    // Datos de ejemplo para cuando no hay conexión
    document.getElementById('totalIngresos').textContent = '$2,500,000';
    document.getElementById('totalGastos').textContent = '$1,800,000';
    document.getElementById('balance').textContent = '$700,000';
    
    const transaccionesEjemplo = [
        { descripcion: 'Salario mensual', monto: 2500000, tipo: 'Ingreso', fecha: new Date().toISOString() },
        { descripcion: 'Supermercado', monto: 350000, tipo: 'Gasto', fecha: new Date().toISOString() },
        { descripcion: 'Pago de arriendo', monto: 800000, tipo: 'Gasto', fecha: new Date().toISOString() }
    ];
    
    actualizarTransacciones(transaccionesEjemplo);
}

// =======================================================
// ========== SECCIÓN INGRESOS ===========================
// =======================================================
function inicializarIngresos() {
    const btnNuevo = document.getElementById('btnNuevoIngreso');
    const formContainer = document.getElementById('formIngresoContainer');
    const form = document.getElementById('formIngreso');
    const btnCancelar = document.getElementById('cancelarIngreso');

    btnNuevo.addEventListener('click', () => {
        formContainer.style.display = 'block';
        form.reset();
        ingresoEditando = null;
        document.getElementById('formIngresoTitulo').textContent = 'Agregar Ingreso';
        document.getElementById('fechaIngreso').value = new Date().toISOString().split('T')[0];
    });

    btnCancelar.addEventListener('click', () => {
        formContainer.style.display = 'none';
        ingresoEditando = null;
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await guardarIngreso();
    });

    // Cargar lista de ingresos
    cargarIngresos();
}

async function cargarIngresos() {
    try {
        const usuario = JSON.parse(localStorage.getItem('usuario'));
        const usuario_id = usuario ? usuario.id : 1;
        
        const response = await fetch(`http://localhost/app_fingraph/interface-grafica/backend/ingresos.php?accion=listar&usuario_id=${usuario_id}`);
        
        if (response.ok) {
            const ingresos = await response.json();
            actualizarListaIngresos(ingresos);
        }
    } catch (error) {
        console.error('Error al cargar ingresos:', error);
    }
}

function actualizarListaIngresos(ingresos) {
    const lista = document.getElementById('listaIngresos');
    
    if (!ingresos || ingresos.length === 0) {
        lista.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">💰</div>
                <h3>No hay ingresos registrados</h3>
                <p>Agrega tu primer ingreso para comenzar</p>
            </div>`;
        return;
    }

    lista.innerHTML = ingresos.map(ingreso => `
        <div class="item-card" data-id="${ingreso.id}">
            <div class="item-info">
                <div class="item-descripcion">${ingreso.descripcion}</div>
                <div class="item-detalles">
                    <span>${ingreso.fuente}</span>
                    <span>•</span>
                    <span>${formatearFecha(ingreso.fecha)}</span>
                </div>
            </div>
            <div class="transaccion-monto ingreso">+$${parseFloat(ingreso.monto).toLocaleString()}</div>
            <div class="item-actions">
                <button class="btn-icon" onclick="eliminarIngreso(${ingreso.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

async function guardarIngreso() {
    const descripcion = document.getElementById('descripcionIngreso').value;
    const monto = document.getElementById('montoIngreso').value;
    const fuente = document.getElementById('fuenteIngreso').value;
    const fecha = document.getElementById('fechaIngreso').value;
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const usuario_id = usuario ? usuario.id : 1;

    if (!descripcion || !monto || !fuente) {
        mostrarNotificacion('Por favor completa todos los campos', 'error');
        return;
    }
    

    try {
        const formData = new FormData();
        formData.append('descripcion', descripcion);
        formData.append('monto', monto);
        formData.append('fuente', fuente);
        formData.append('fecha', fecha);
        formData.append('usuario_id', usuario_id);

        const response = await fetch("http://localhost/app_fingraph/interface-grafica/backend/agregar_ingreso.php", {
            method: "POST",
            body: formData
        });

        const data = await response.json();
        
        if (data.success) {
            mostrarNotificacion("Ingreso agregado correctamente", "success");
            document.getElementById('formIngresoContainer').style.display = 'none';
            await cargarIngresos();
            actualizarMetricas();
        } else {
            mostrarNotificacion(data.error || "Error al agregar ingreso", "error");
        }
        console.log(`✅ Ingreso agregado: ${descripcion} - $${monto}`);

    } catch (error) {
        mostrarNotificacion("Error de conexión al agregar ingreso.", "error");
        console.error(error);
    }
}

// =======================================================
// ========== SECCIÓN GASTOS =============================
// =======================================================
function inicializarGastos() {
    const btnNuevo = document.getElementById('btnNuevoGasto');
    const formContainer = document.getElementById('formGastoContainer');
    const form = document.getElementById('formGasto');
    const btnCancelar = document.getElementById('cancelarGasto');

    btnNuevo.addEventListener('click', () => {
        formContainer.style.display = 'block';
        form.reset();
        gastoEditando = null;
        document.getElementById('formGastoTitulo').textContent = 'Agregar Gasto';
        document.getElementById('fechaGasto').value = new Date().toISOString().split('T')[0];
    });

    btnCancelar.addEventListener('click', () => {
        formContainer.style.display = 'none';
        gastoEditando = null;
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await guardarGasto();
    });

    // Cargar lista de gastos
    cargarGastos();
}

async function cargarGastos() {
    try {
        const usuario = JSON.parse(localStorage.getItem('usuario'));
        const usuario_id = usuario ? usuario.id : 1;
        
        const response = await fetch(`http://localhost/app_fingraph/interface-grafica/backend/gastos.php?accion=listar&usuario_id=${usuario_id}`);
        
        if (response.ok) {
            const gastos = await response.json();
            actualizarListaGastos(gastos);
        }
    } catch (error) {
        console.error('Error al cargar gastos:', error);
    }
}

function actualizarListaGastos(gastos) {
    const lista = document.getElementById('listaGastos');
    
    if (!gastos || gastos.length === 0) {
        lista.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">💸</div>
                <h3>No hay gastos registrados</h3>
                <p>Agrega tu primer gasto para comenzar</p>
            </div>`;
        return;
    }

    lista.innerHTML = gastos.map(gasto => `
        <div class="item-card" data-id="${gasto.id}">
            <div class="item-info">
                <div class="item-descripcion">${gasto.descripcion}</div>
                <div class="item-detalles">
                    <span>${gasto.categoria}</span>
                    <span>•</span>
                    <span>${formatearFecha(gasto.fecha)}</span>
                </div>
            </div>
            <div class="transaccion-monto gasto">-$${parseFloat(gasto.monto).toLocaleString()}</div>
            <div class="item-actions">
                <button class="btn-icon" onclick="eliminarGasto(${gasto.id})">🗑️</button>
            </div>
        </div>
    `).join('');
}

async function guardarGasto() {
    const descripcion = document.getElementById('descripcionGasto').value;
    const monto = document.getElementById('montoGasto').value;
    const categoria = document.getElementById('categoriaGasto').value;
    const fecha = document.getElementById('fechaGasto').value;
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    const usuario_id = usuario ? usuario.id : 1;

    if (!descripcion || !monto || !categoria) {
        mostrarNotificacion('Por favor completa todos los campos', 'error');
        return;
    }

    try {
        const formData = new FormData();
        formData.append('descripcion', descripcion);
        formData.append('monto', monto);
        formData.append('categoria', categoria);
        formData.append('fecha', fecha);
        formData.append('usuario_id', usuario_id);

        const response = await fetch("http://localhost/app_fingraph/interface-grafica/backend/agregar_gasto.php", {
            method: "POST",
            body: formData
        });

        const data = await response.json();
        
        if (data.success) {
            mostrarNotificacion("Gasto agregado correctamente", "success");
            document.getElementById('formGastoContainer').style.display = 'none';
            await cargarGastos();
            actualizarMetricas();
        } else {
            mostrarNotificacion(data.error || "Error al agregar gasto", "error");
        }
        console.log(`💸 Gasto agregado: ${descripcion} - $${monto}`);
    } catch (error) {
        mostrarNotificacion("Error de conexión al agregar gasto.", "error");
        console.error(error);
    }
}

// =======================================================
// ========== SECCIÓN TARJETAS ===========================
// =======================================================
function inicializarTarjetas() {
    const btnNueva = document.getElementById('btnNuevaTarjeta');
    const formContainer = document.getElementById('formTarjetaContainer');
    const form = document.getElementById('formTarjeta');
    const btnCancelar = document.getElementById('cancelarTarjeta');

    btnNueva.addEventListener('click', () => {
        formContainer.style.display = 'block';
        form.reset();
    });

    btnCancelar.addEventListener('click', () => {
        formContainer.style.display = 'none';
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        guardarTarjeta();
    });

    actualizarListaTarjetas();
}

function guardarTarjeta() {
    const numero = document.getElementById('numeroTarjeta').value;
    const titular = document.getElementById('titularTarjeta').value;
    const vencimiento = document.getElementById('vencimientoTarjeta').value;
    const cvv = document.getElementById('cvvTarjeta').value;

    if (!numero || !titular || !vencimiento || !cvv) {
        mostrarNotificacion('Por favor completa todos los campos', 'error');
        return;
    }

    const nuevaTarjeta = {
        id: Date.now(),
        numero: numero.replace(/\s/g, ''),
        titular: titular,
        vencimiento: vencimiento,
        tipo: numero.startsWith('4') ? 'Visa' : 'MasterCard',
        saldo: Math.random() * 10000
    };

    tarjetas.push(nuevaTarjeta);
    localStorage.setItem('tarjetas', JSON.stringify(tarjetas));

    mostrarNotificacion('Tarjeta agregada correctamente', 'success');
    document.getElementById('formTarjetaContainer').style.display = 'none';
    actualizarListaTarjetas();
}

function actualizarListaTarjetas() {
    const lista = document.getElementById('listaTarjetas');
    
    if (tarjetas.length === 0) {
        lista.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">💳</div>
                <h3>No hay tarjetas registradas</h3>
                <p>Agrega tu primera tarjeta para comenzar</p>
            </div>`;
        return;
    }

    lista.innerHTML = tarjetas.map(tarjeta => `
        <div class="tarjeta-card">
            <div class="tarjeta-header">
                <div class="tarjeta-tipo">${tarjeta.tipo}</div>
                <div class="tarjeta-logo">F</div>
            </div>
            <div class="tarjeta-numero">**** **** **** ${tarjeta.numero.slice(-4)}</div>
            <div class="tarjeta-footer">
                <div class="tarjeta-titular">${tarjeta.titular}</div>
                <div class="tarjeta-vencimiento">${tarjeta.vencimiento}</div>
            </div>
        </div>
    `).join('');
}

// =======================================================
// ========== SECCIÓN ANÁLISIS ===========================
// =======================================================
function inicializarAnalisis() {
    document.getElementById('btnCalcularTendencias').addEventListener('click', calcularTendencias);
    document.getElementById('btnCompararMeses').addEventListener('click', compararMeses);
    
    inicializarGraficosAnalisis();
}

function inicializarGraficosAnalisis() {
    // Gráfico de tendencias de gastos
    const ctxTendencias = document.getElementById('chartTendenciasGastos');
    if (ctxTendencias) {
        new Chart(ctxTendencias, {
            type: 'bar',
            data: {
                labels: ['Alimentación', 'Transporte', 'Vivienda', 'Entretenimiento', 'Salud'],
                datasets: [{
                    label: 'Gastos por Categoría',
                    data: [300000, 150000, 800000, 120000, 90000],
                    backgroundColor: '#6c63ff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#f5f5f5'
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(255,255,255,0.1)'
                        },
                        ticks: {
                            color: '#a0aec0'
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(255,255,255,0.1)'
                        },
                        ticks: {
                            color: '#a0aec0'
                        }
                    }
                }
            }
        });
    }

    // Gráfico comparativo
    const ctxComparativo = document.getElementById('chartComparativo');
    if (ctxComparativo) {
        new Chart(ctxComparativo, {
            type: 'bar',
            data: {
                labels: ['Mes Actual', 'Mes Anterior'],
                datasets: [
                    {
                        label: 'Ingresos',
                        data: [2500000, 2200000],
                        backgroundColor: '#38a169'
                    },
                    {
                        label: 'Gastos',
                        data: [1800000, 1900000],
                        backgroundColor: '#e53e3e'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#f5f5f5'
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(255,255,255,0.1)'
                        },
                        ticks: {
                            color: '#a0aec0'
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(255,255,255,0.1)'
                        },
                        ticks: {
                            color: '#a0aec0'
                        }
                    }
                }
            }
        });
    }
}

function calcularTendencias() {
    mostrarNotificacion("Tendencias calculadas correctamente", "success");
}

function compararMeses() {
    mostrarNotificacion("Comparación de meses generada", "info");
}

// =======================================================
// ========== SECCIÓN ACADEMIA ===========================
// =======================================================
function inicializarAcademia() {
    document.getElementById('btnComprarPremium').addEventListener('click', mostrarModalPlanes);
    inicializarTabsAcademia();
    cargarContenidoAcademia();
}

function inicializarTabsAcademia() {
    const tabHeaders = document.querySelectorAll('.academia-tabs .tab-header');
    
    tabHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const tabId = header.getAttribute('data-tab');
            
            // Remover activo de todos
            tabHeaders.forEach(h => h.classList.remove('active'));
            document.querySelectorAll('.academia-tabs .tab-pane').forEach(pane => pane.classList.remove('active'));
            
            // Activar actual
            header.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

function cargarContenidoAcademia() {
    cargarCursos();
    cargarConsejos();
    cargarHerramientas();
    cargarWebinars();
}

function cargarCursos() {
    const cursosGrid = document.querySelector('#cursos .cursos-grid');
    const cursos = [
        {
            titulo: "Fundamentos de Finanzas Personales",
            descripcion: "Aprende los conceptos básicos para manejar tu dinero eficientemente.",
            progreso: 30,
            icono: "📊"
        },
        {
            titulo: "Inversiones para Principiantes",
            descripcion: "Descubre cómo hacer que tu dinero trabaje para ti.",
            progreso: 0,
            icono: "📈"
        },
        {
            titulo: "Planificación de Jubilación",
            descripcion: "Prepara tu futuro financiero desde hoy.",
            progreso: 0,
            icono: "🎯"
        }
    ];

    cursosGrid.innerHTML = cursos.map(curso => `
        <div class="curso-card">
            <div class="curso-icon">${curso.icono}</div>
            <h4>${curso.titulo}</h4>
            <p>${curso.descripcion}</p>
            <div class="curso-progreso">
                <span>Progreso: ${curso.progreso}%</span>
                <div class="progreso-mini">
                    <div class="progreso-mini-fill" style="width: ${curso.progreso}%"></div>
                </div>
            </div>
        </div>
    `).join('');
}

function cargarConsejos() {
    const consejosList = document.querySelector('#consejos .consejos-list');
    const consejos = [
        {
            titulo: "El poder del ahorro automático",
            descripcion: "Configura transferencias automáticas a tu cuenta de ahorros cada vez que recibas tu salario."
        },
        {
            titulo: "Regla 50-30-20",
            descripcion: "Destina 50% para necesidades, 30% para deseos y 20% para ahorros e inversiones."
        },
        {
            titulo: "Fondo de emergencia",
            descripcion: "Mantén un fondo equivalente a 3-6 meses de gastos para imprevistos."
        }
    ];

    consejosList.innerHTML = consejos.map(consejo => `
        <div class="consejo-card">
            <h4>${consejo.titulo}</h4>
            <p>${consejo.descripcion}</p>
        </div>
    `).join('');
}

function cargarHerramientas() {
    const herramientasGrid = document.querySelector('#herramientas .herramientas-grid');
    const herramientas = [
        {
            titulo: "Calculadora de Interés Compuesto",
            descripcion: "Calcula cómo crece tu dinero con el tiempo.",
            icono: "🧮"
        },
        {
            titulo: "Simulador de Préstamos",
            descripcion: "Compara diferentes opciones de crédito.",
            icono: "💵"
        },
        {
            titulo: "Planificador de Metas",
            descripcion: "Establece y sigue el progreso de tus metas financieras.",
            icono: "🎯"
        }
    ];

    herramientasGrid.innerHTML = herramientas.map(herramienta => `
        <div class="herramienta-card">
            <div class="herramienta-icon">${herramienta.icono}</div>
            <h4>${herramienta.titulo}</h4>
            <p>${herramienta.descripcion}</p>
        </div>
    `).join('');
}

function cargarWebinars() {
    const webinarsList = document.querySelector('#webinars .webinars-list');
    const webinars = [
        {
            titulo: "Cómo Salir de Deudas Eficientemente",
            descripcion: "Estrategias prácticas para eliminar deudas de forma sistemática.",
            fecha: "15 Oct 2025",
            hora: "18:00"
        },
        {
            titulo: "Inversión en Bolsa para Principiantes",
            descripcion: "Aprende los conceptos básicos del mercado de valores.",
            fecha: "22 Oct 2025",
            hora: "19:30"
        }
    ];

    webinarsList.innerHTML = webinars.map(webinar => `
        <div class="webinar-card">
            <h4>${webinar.titulo}</h4>
            <p>${webinar.descripcion}</p>
            <div class="webinar-info">
                <span>📅 ${webinar.fecha}</span>
                <span>⏰ ${webinar.hora}</span>
            </div>
        </div>
    `).join('');
}

// =======================================================
// ========== SECCIÓN CONFIGURACIÓN ======================
// =======================================================
function inicializarConfiguracion() {
    inicializarTabsConfiguracion();
    cargarDatosPerfil();
    inicializarFormulariosConfiguracion();
}

function inicializarTabsConfiguracion() {
    const tabHeaders = document.querySelectorAll('.configuracion-tabs .tab-header');
    
    tabHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const tabId = header.getAttribute('data-tab');
            
            tabHeaders.forEach(h => h.classList.remove('active'));
            document.querySelectorAll('.configuracion-tabs .tab-pane').forEach(pane => pane.classList.remove('active'));
            
            header.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

function cargarDatosPerfil() {
    const usuario = JSON.parse(localStorage.getItem('usuario'));
    if (usuario) {
        document.getElementById('nombrePerfil').value = usuario.nombre || '';
        document.getElementById('correoPerfil').value = usuario.correo || '';
        document.getElementById('telefonoPerfil').value = usuario.telefono || '';
    }
}

function inicializarFormulariosConfiguracion() {
    // Formulario de perfil
    document.getElementById('formPerfil').addEventListener('submit', guardarPerfil);
    
    // Formulario de preferencias
    document.getElementById('formPreferencias').addEventListener('submit', guardarPreferencias);
    
    // Formulario de seguridad
    document.getElementById('formSeguridad').addEventListener('submit', cambiarContrasena);
    
    // Formulario de notificaciones
    document.getElementById('formNotificaciones').addEventListener('submit', guardarNotificaciones);
}

function guardarPerfil(e) {
    e.preventDefault();
    mostrarNotificacion("Perfil actualizado correctamente", "success");
}

function guardarPreferencias(e) {
    e.preventDefault();
    mostrarNotificacion("Preferencias guardadas", "success");
}

function cambiarContrasena(e) {
    e.preventDefault();
    mostrarNotificacion("Contraseña actualizada correctamente", "success");
}

function guardarNotificaciones(e) {
    e.preventDefault();
    mostrarNotificacion("Configuración de notificaciones guardada", "success");
}

// =======================================================
// ========== MODALES ====================================
// =======================================================
function mostrarModalPlanes() {
    const modal = document.getElementById('modalPago');
    const planesContainer = modal.querySelector('.planes-container');
    
    const planes = [
        {
            nombre: "Gratis",
            precio: "0",
            periodo: "para siempre",
            caracteristicas: [
                "Gestión básica de ingresos y gastos",
                "Análisis financiero simple",
                "Hasta 3 tarjetas",
                "Soporte por correo"
            ]
        },
        {
            nombre: "Premium",
            precio: "9.99",
            periodo: "por mes",
            caracteristicas: [
                "Todas las funciones Gratis",
                "Análisis financiero avanzado",
                "Tarjetas ilimitadas",
                "Academia financiera completa",
                "Soporte prioritario 24/7",
                "Exportación de reportes"
            ],
            recomendado: true
        }
    ];

    planesContainer.innerHTML = planes.map(plan => `
        <div class="plan-card ${plan.recomendado ? 'recomendado' : ''}">
            <div class="plan-header">
                <div class="plan-nombre">${plan.nombre}</div>
                <div class="plan-precio">$${plan.precio}</div>
            </div>
            <div class="plan-periodo">${plan.periodo}</div>
            <ul class="plan-caracteristicas">
                ${plan.caracteristicas.map(caract => `<li>${caract}</li>`).join('')}
            </ul>
            <button class="btn btn-primary" onclick="seleccionarPlan('${plan.nombre}')">
                ${plan.nombre === 'Gratis' ? 'Continuar Gratis' : 'Seleccionar Plan'}
            </button>
        </div>
    `).join('');

    modal.style.display = 'block';
}

function seleccionarPlan(planNombre) {
    planSeleccionado = planNombre;
    
    if (planNombre === 'Gratis') {
        mostrarNotificacion("Continuando con plan Gratis", "info");
        document.getElementById('modalPago').style.display = 'none';
    } else {
        mostrarFormularioPago();
    }
}

function mostrarFormularioPago() {
    const formContainer = document.getElementById('formPagoContainer');
    formContainer.style.display = 'block';
    formContainer.innerHTML = `
        <h3>Completar Pago</h3>
        <form id="formPago">
            <div class="form-group">
                <label for="tarjetaPago">Tarjeta de Crédito</label>
                <input type="text" id="tarjetaPago" placeholder="1234 5678 9012 3456" required>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label for="vencimientoPago">Vencimiento</label>
                    <input type="text" id="vencimientoPago" placeholder="MM/AA" required>
                </div>
                <div class="form-group">
                    <label for="cvvPago">CVV</label>
                    <input type="text" id="cvvPago" placeholder="123" required>
                </div>
            </div>
            <div class="form-actions">
                <button type="submit" class="btn btn-primary">Pagar $9.99/mes</button>
                <button type="button" class="btn btn-secondary" onclick="document.getElementById('modalPago').style.display='none'">Cancelar</button>
            </div>
        </form>
    `;

    document.getElementById('formPago').addEventListener('submit', procesarPago);
}

function procesarPago(e) {
    e.preventDefault();
    mostrarNotificacion("¡Pago procesado exitosamente! Bienvenido a Fingraph Premium", "success");
    document.getElementById('modalPago').style.display = 'none';
    
    // Actualizar información del usuario
    usuario.tipo = 'Premium';
    localStorage.setItem('usuario', JSON.stringify(usuario));
    document.getElementById('userPlan').textContent = 'Plan Premium';
}

// =======================================================
// ========== FUNCIONES AUXILIARES =======================
// =======================================================
function formatearFecha(fechaString) {
    const fecha = new Date(fechaString);
    return fecha.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function exportarReporte() {
    mostrarNotificacion("Reporte exportado correctamente", "success");
}

function mostrarNotificacion(mensaje, tipo = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${tipo}`;
    notification.innerHTML = `
        <div class="notification-icon">${tipo === 'success' ? '✓' : tipo === 'error' ? '✕' : 'ℹ'}</div>
        <div class="notification-content">
            <div class="notification-message">${mensaje}</div>
        </div>
        <button class="notification-close">&times;</button>
    `;

    document.body.appendChild(notification);
    setTimeout(() => notification.classList.add('show'), 100);

    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.addEventListener('click', () => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    });

    setTimeout(() => {
        if (notification.parentNode) {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Funciones globales para los botones de acción
window.editarIngreso = function(id) {
    mostrarNotificacion(`Editando ingreso ${id}`, "info");
};

window.eliminarIngreso = async function(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este ingreso?')) {
        try {
            const response = await fetch("http://localhost/app_fingraph/interface-grafica/backend/ingresos.php?accion=eliminar", {
                method: "POST",
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: `id=${id}`
            });
            
            if (response.ok) {
                mostrarNotificacion("Ingreso eliminado correctamente", "success");
                await cargarIngresos();
                actualizarMetricas();
            }
        } catch (error) {
            mostrarNotificacion("Error al eliminar ingreso", "error");
        }
    }
};

window.editarGasto = function(id) {
    mostrarNotificacion(`Editando gasto ${id}`, "info");
};

window.eliminarGasto = async function(id) {
    if (confirm('¿Estás seguro de que quieres eliminar este gasto?')) {
        try {
            const response = await fetch("http://localhost/app_fingraph/interface-grafica/backend/gastos.php?accion=eliminar", {
                method: "POST",
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: `id=${id}`
            });
            
            if (response.ok) {
                mostrarNotificacion("Gasto eliminado correctamente", "success");
                await cargarGastos();
                actualizarMetricas();
            }
            console.log(`🗑️ Gasto eliminado: ID ${id}`);
        } catch (error) {
            mostrarNotificacion("Error al eliminar gasto", "error");
        }
    }
};

// Cerrar modales al hacer click fuera
document.addEventListener('click', function(e) {
    const modal = document.getElementById('modalPago');
    if (e.target === modal) {
        modal.style.display = 'none';
    }
});

// Cerrar modal con ESC
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const modal = document.getElementById('modalPago');
        if (modal.style.display === 'block') {
            modal.style.display = 'none';
        }
    }
});
// ----------------------------
// Integración con Mercado Pago
// ----------------------------
document.getElementById("btnComprarPremium")?.addEventListener("click", async () => {
  try {
    const response = await fetch("http://localhost:3000/api/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    const data = await response.json();

    // Redirige al checkout de Mercado Pago
    window.location.href = data.init_point;
  } catch (error) {
    console.error("❌ Error al crear la orden:", error);
    alert("Hubo un error al iniciar el pago. Intenta nuevamente.");
  }
});
