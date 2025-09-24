// Elementos del DOM
const loginScreen = document.getElementById("loginScreen");
const homeScreen = document.getElementById("homeScreen");
const loginForm = document.getElementById("loginForm");
const formReserva = document.getElementById("formReserva");
const reservasContainer = document.getElementById("reservasContainer");

// Variables globales
let reservas = [];
let currentUser = null;

// Configurar fecha mínima (hoy)
document.getElementById('fecha').min = new Date().toISOString().split('T')[0];

// Función para mostrar alertas
function mostrarAlerta(containerId, mensaje, tipo) {
  const container = document.getElementById(containerId);
  container.innerHTML = `<div class="alert alert-${tipo}">${mensaje}</div>`;
  setTimeout(() => { container.innerHTML = ''; }, 5000);
}

// Login
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const user = document.getElementById("username").value.trim();
  const pass = document.getElementById("password").value;
  
  if (user === "admin" && pass === "1234") {
    currentUser = user;
    loginScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");
    homeScreen.classList.add("fade-in");
    mostrarAlerta("reservaAlert", "¡Bienvenido! Has iniciado sesión correctamente.", "success");
    loginForm.reset();
  } else {
    mostrarAlerta("loginAlert", "❌ Usuario o contraseña incorrectos. Intenta nuevamente.", "error");
  }
});

// Logout
function logout() {
  if (confirm("¿Estás seguro de que deseas cerrar sesión?")) {
    currentUser = null;
    homeScreen.classList.add("hidden");
    loginScreen.classList.remove("hidden");
    loginScreen.classList.add("fade-in");
    loginForm.reset();
    document.getElementById("reservaForm").classList.add("hidden");
    document.getElementById("listaReservas").classList.add("hidden");
  }
}

// Mostrar secciones
function mostrarSeccion(id) {
  document.getElementById("reservaForm").classList.add("hidden");
  document.getElementById("listaReservas").classList.add("hidden");
  setTimeout(() => {
    const seccion = document.getElementById(id);
    seccion.classList.remove("hidden");
    seccion.classList.add("fade-in");
    if (id === "listaReservas") mostrarReservas();
  }, 150);
}

// Generar ID
function generarId() { return 'RES-' + Date.now().toString().slice(-6); }

// Formatear fecha y hora
function formatearFecha(fecha) {
  return new Date(fecha + 'T00:00:00').toLocaleDateString('es-ES', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });
}
function formatearHora(hora) {
  return new Date(`2000-01-01T${hora}`).toLocaleTimeString('es-ES', {
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

// Guardar reserva
formReserva.addEventListener("submit", (e) => {
  e.preventDefault();
  const nombre = document.getElementById("nombre").value.trim();
  const telefono = document.getElementById("telefono").value.trim();
  const personas = document.getElementById("personas").value;
  const mesa = document.getElementById("mesa").value;
  const fecha = document.getElementById("fecha").value;
  const hora = document.getElementById("hora").value;
  const comentarios = document.getElementById("comentarios").value.trim();

  const fechaSeleccionada = new Date(fecha);
  const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  if (fechaSeleccionada < hoy) {
    mostrarAlerta("reservaAlert", "❌ No puedes hacer reservas para fechas pasadas.", "error");
    return;
  }

  const nuevaReserva = {
    id: generarId(), nombre, telefono, personas, mesa,
    fecha, hora, comentarios, fechaCreacion: new Date().toISOString()
  };
  reservas.push(nuevaReserva);

  mostrarAlerta("reservaAlert", "🎉 ¡Reserva realizada con éxito! Tu mesa está confirmada.", "success");
  formReserva.reset();
  setTimeout(() => { document.getElementById("nombre").focus(); }, 100);
});

// Eliminar reserva
function eliminarReserva(id) {
  if (confirm("¿Estás seguro de que deseas cancelar esta reserva?")) {
    reservas = reservas.filter(r => r.id !== id);
    mostrarReservas();
    mostrarAlerta("reservaAlert", "✅ Reserva cancelada exitosamente.", "success");
  }
}

// Mostrar reservas
function mostrarReservas() {
  reservasContainer.innerHTML = "";
  if (reservas.length === 0) {
    reservasContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📅</div>
        <h3>No tienes reservas aún</h3>
        <p>¡Haz tu primera reserva y disfruta de una experiencia culinaria increíble!</p>
      </div>`;
    return;
  }

  const reservasOrdenadas = reservas.sort((a, b) => {
    return new Date(`${a.fecha}T${a.hora}`) - new Date(`${b.fecha}T${b.hora}`);
  });

  reservasOrdenadas.forEach((reserva) => {
    const div = document.createElement("div");
    div.classList.add("reservation-card");
    const mesaTexto = reserva.mesa === 'sin-preferencia'
      ? 'Sin preferencia'
      : reserva.mesa.charAt(0).toUpperCase() + reserva.mesa.slice(1).replace('-', ' ');
    div.innerHTML = `
      <button class="btn-delete" onclick="eliminarReserva('${reserva.id}')" title="Cancelar reserva">✕</button>
      <div class="reservation-header">
        <div class="reservation-name">${reserva.nombre}</div>
        <div class="reservation-id">${reserva.id}</div>
      </div>
      <div class="reservation-details">
        <div class="detail-item"><span class="detail-icon">👥</span>${reserva.personas} ${reserva.personas == 1 ? 'persona' : 'personas'}</div>
        <div class="detail-item"><span class="detail-icon">📞</span>${reserva.telefono}</div>
        <div class="detail-item"><span class="detail-icon">📅</span>${formatearFecha(reserva.fecha)}</div>
        <div class="detail-item"><span class="detail-icon">🕐</span>${formatearHora(reserva.hora)}</div>
        <div class="detail-item"><span class="detail-icon">🪑</span>${mesaTexto}</div>
        ${reserva.comentarios ? `<div class="detail-item" style="grid-column: 1 / -1;"><span class="detail-icon">💬</span>${reserva.comentarios}</div>` : ''}
      </div>`;
    reservasContainer.appendChild(div);
  });
}

// Mejorar UX
document.addEventListener('DOMContentLoaded', function() {
  document.getElementById('username').focus();
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('mouseenter', function() { this.style.transform = 'translateY(-2px)'; });
    btn.addEventListener('mouseleave', function() { this.style.transform = 'translateY(0)'; });
  });
});
