import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface ProductoBar {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  state: string;
}

interface ProductoBarNuevo {
  name: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  state: string;
}

@Component({
  selector: 'app-bar',
  imports: [FormsModule],
  templateUrl: './bar.html',
  styleUrl: './bar.css'
})
export class Bar implements OnInit {

  productos: ProductoBar[] = [];
  productosFiltrados: ProductoBar[] = [];

  mostrarFormulario = false;

  nuevoProducto: ProductoBarNuevo = {
    name: '',
    category: '',
    description: '',
    price: 0,
    stock: 0,
    state: 'active'
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.cargarProductos();
  }

  // =========================
  // CARGAR PRODUCTOS
  // =========================

  cargarProductos(): void {

    this.api.get<ProductoBar[]>('api/BarProducts').subscribe({

      next: (data) => {

        this.productos = data;
        this.productosFiltrados = data;

        console.log('✅ Productos del bar cargados:', data);

      },

      error: (error) => {

        console.error(
          '❌ Error al cargar productos del bar:',
          error
        );

      }

    });

  }

  // =========================
  // BUSCAR
  // =========================

  buscarProducto(event: Event): void {

    const input = event.target as HTMLInputElement;
    const texto = input.value.toLowerCase();

    this.productosFiltrados = this.productos.filter(producto =>

      producto.name.toLowerCase().includes(texto) ||

      producto.category.toLowerCase().includes(texto) ||

      producto.state.toLowerCase().includes(texto)

    );

  }

  // =========================
  // FORMULARIO
  // =========================

  abrirFormulario(): void {

    this.mostrarFormulario = true;

  }

  cerrarFormulario(): void {

    this.mostrarFormulario = false;

    this.nuevoProducto = {

      name: '',
      category: '',
      description: '',
      price: 0,
      stock: 0,
      state: 'active'

    };

  }

  // =========================
  // GUARDAR
  // =========================

  guardarProducto(): void {

    console.log(
      '🔥 SE EJECUTÓ guardarProducto()'
    );

    console.log(
      '📤 Datos enviados:',
      this.nuevoProducto
    );

    if (

      !this.nuevoProducto.name ||

      !this.nuevoProducto.category ||

      this.nuevoProducto.price <= 0 ||

      this.nuevoProducto.stock < 0

    ) {

      alert(
        'Completa correctamente los datos del producto.'
      );

      return;

    }

    this.api.post<ProductoBar, ProductoBarNuevo>(

      'api/BarProducts',

      this.nuevoProducto

    ).subscribe({

      next: (productoCreado) => {

        console.log(
          '✅ PRODUCTO GUARDADO:',
          productoCreado
        );

        alert(
          'Producto guardado correctamente 🎉'
        );

        this.cerrarFormulario();

        this.cargarProductos();

      },

      error: (error) => {

        console.error(
          '❌ ERROR AL GUARDAR PRODUCTO:',
          error
        );

        console.error(
          '📌 Status:',
          error.status
        );

        console.error(
          '📌 Respuesta:',
          error.error
        );

        alert(
          '❌ No se pudo guardar el producto.\n' +
          'Revisa la consola del navegador.'
        );

      }

    });

  }

  // =========================
  // ESTADÍSTICAS
  // =========================

  get totalProductos(): number {

    return this.productos.length;

  }

  get productosActivos(): number {

    return this.productos.filter(

      producto =>
        producto.state.toLowerCase() === 'active'

    ).length;

  }

  get stockTotal(): number {

    return this.productos.reduce(

      (total, producto) =>
        total + producto.stock,

      0

    );

  }

  get productosAgotados(): number {

    return this.productos.filter(

      producto =>
        producto.stock === 0

    ).length;

  }

}