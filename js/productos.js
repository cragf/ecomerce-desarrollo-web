// productos.js

import { obtenerProductos } from "./api.js";
import { agregarAlCarrito } from "./carrito.js";

class Producto {
  constructor(id, nombre, precio, categoria, marca, stock, imagen) {
    this.id = id;
    this.nombre = nombre;
    this.precio = precio;
    this.categoria = categoria;
    this.marca = marca;
    this.stock = stock || 0;
    this.imagen = imagen || "";
  }
}

let listaProductos = [];

function conectarBotones() {
  const botones = document.querySelectorAll("button[data-id]");
  botones.forEach((boton) => {
    // Remover listeners anteriores para evitar duplicados
    boton.removeEventListener("click", manejarClick);
    boton.addEventListener("click", manejarClick);
  });
}

function manejarClick(evento) {
  const boton = evento.currentTarget;
  const id = Number(boton.dataset.id);
  const producto = listaProductos.find((p) => p.id === id);

  if (!producto) {
    console.warn(`Producto con ID ${id} no encontrado`);
    return;
  }

  if (producto.stock <= 0) {
    mostrarMensaje("❌ Producto agotado", true);
    return;
  }

  agregarAlCarrito(producto);
}

function mostrarMensaje(mensaje, esError) {
  const output = document.getElementById("resultado-formulario");
  if (output) {
    output.textContent = mensaje;
    output.style.color = esError ? "#EF4444" : "#10B981";
    setTimeout(() => {
      output.textContent = "";
    }, 3000);
  }
}

function inicializarBuscador() {
  // Buscador en productos.html (aside)
  const buscador = document.getElementById("buscar-producto");
  if (buscador) {
    buscador.addEventListener("input", (e) => {
      const termino = e.target.value.toLowerCase().trim();
      const articulos = document.querySelectorAll("section[aria-labelledby='titulo-listado'] article");

      articulos.forEach((articulo) => {
        const nombre = articulo.querySelector("h3")?.textContent?.toLowerCase() || "";
        const descripcion = articulo.querySelector("p")?.textContent?.toLowerCase() || "";
        const coincide = nombre.includes(termino) || descripcion.includes(termino);
        articulo.style.display = coincide || !termino ? "" : "none";
      });
    });
  }

  // Buscador en header (todas las páginas)
  const buscadorHeader = document.querySelector('header input[type="search"]');
  if (buscadorHeader) {
    buscadorHeader.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const termino = buscadorHeader.value.trim();
        if (termino) {
          window.location.href = `productos.html?q=${encodeURIComponent(termino)}`;
        }
      }
    });
  }
}

async function inicializarProductos() {
  listaProductos = await obtenerProductos();

  if (listaProductos.length === 0) {
    console.warn("⚠️ No se pudieron cargar productos");
    return;
  }

  console.log(`✅ ${listaProductos.length} productos cargados correctamente`);
  conectarBotones();
  inicializarBuscador();

  // Si hay parámetro de búsqueda en la URL, aplicarlo
  const params = new URLSearchParams(window.location.search);
  const q = params.get("q");
  if (q) {
    const buscador = document.getElementById("buscar-producto");
    if (buscador) {
      buscador.value = q;
      buscador.dispatchEvent(new Event("input"));
    }
  }
}

document.addEventListener("DOMContentLoaded", inicializarProductos);

export { Producto, listaProductos };