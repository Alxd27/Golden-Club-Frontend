import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface CategoriaProducto {
  id: number;
  name: string;
  state: string;
}

interface ProductoBar {
  id: number;
  productCategoryId: number;
  code: string;
  name: string;
  description: string;
  unit: string;
  stock: number;
  salePrice: number;
  state: string;
}

interface ProductoBarNuevo {
  productCategoryId: number | null;
  code: string;
  name: string;
  description: string;
  unit: string;
  stock: number;
  salePrice: number;
  state: string;
}

@Component({
  selector: 'app-bar',
  imports: [FormsModule],
  templateUrl: './bar.html',
  styleUrl: './bar.css'
})
export class Bar implements OnInit {

  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  productos: ProductoBar[] = [];
  productosFiltrados: ProductoBar[] = [];

  categorias: CategoriaProducto[] = [
    { id: 2, name: 'Gaseosas', state: 'active' },
    { id: 3, name: 'Agua', state: 'active' },
    { id: 4, name: 'Jugos', state: 'active' },
    { id: 5, name: 'Snacks', state: 'active' },
    { id: 6, name: 'Comida', state: 'active' },
    { id: 7, name: 'Otros', state: 'active' }
  ];

  mostrarFormulario = false;

  nuevoProducto: ProductoBarNuevo = {
    productCategoryId: null,
    code: '',
    name: '',
    description: '',
    unit: 'Unidad',
    stock: 0,
    salePrice: 0,
    state: 'active'
  };

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
    this.api.get<any>('api/Products').subscribe({
      next: respuesta => {

        console.log('PRODUCTOS RECIBIDOS:', respuesta);

        let datos: ProductoBar[] = [];

        if (Array.isArray(respuesta)) {
          datos = respuesta;
        } else if (Array.isArray(respuesta?.data)) {
          datos = respuesta.data;
        } else if (Array.isArray(respuesta?.items)) {
          datos = respuesta.items;
        }

        this.productos = [...datos];
        this.productosFiltrados = [...datos];

        console.log('TOTAL PRODUCTOS:', this.productos.length);

        this.cdr.detectChanges();
      },

      error: error => {
        console.error('ERROR AL CARGAR PRODUCTOS:', error);

        this.productos = [];
        this.productosFiltrados = [];

        this.cdr.detectChanges();
      }
    });
  }

  buscarProducto(event: Event): void {

    const texto = (event.target as HTMLInputElement).value
      .toLowerCase()
      .trim();

    this.productosFiltrados = this.productos.filter(producto =>
      producto.name.toLowerCase().includes(texto) ||
      (producto.description ?? '').toLowerCase().includes(texto) ||
      this.obtenerNombreCategoria(producto.productCategoryId)
        .toLowerCase()
        .includes(texto) ||
      producto.state.toLowerCase().includes(texto)
    );
  }

  abrirFormulario(): void {
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {

    this.mostrarFormulario = false;

    this.nuevoProducto = {
      productCategoryId: null,
      code: '',
      name: '',
      description: '',
      unit: 'Unidad',
      stock: 0,
      salePrice: 0,
      state: 'active'
    };
  }

  guardarProducto(): void {

    if (
      !this.nuevoProducto.productCategoryId ||
      !this.nuevoProducto.name.trim() ||
      this.nuevoProducto.salePrice <= 0 ||
      this.nuevoProducto.stock < 0
    ) {
      alert('Completa correctamente los datos del producto.');
      return;
    }

    const productoParaGuardar = {
      productCategoryId: this.nuevoProducto.productCategoryId,
      code: `PROD-${Date.now()}`,
      name: this.nuevoProducto.name.trim(),
      description: this.nuevoProducto.description.trim(),
      unit: 'Unidad',
      stock: this.nuevoProducto.stock,
      salePrice: this.nuevoProducto.salePrice,
      state: this.nuevoProducto.state
    };

    console.log('ENVIANDO PRODUCTO:', productoParaGuardar);

    this.api.post<any, typeof productoParaGuardar>(
      'api/Products',
      productoParaGuardar
    ).subscribe({

      next: producto => {

        console.log('PRODUCTO GUARDADO:', producto);

        alert('Producto guardado correctamente 🎉');

        this.cerrarFormulario();

        this.cargarProductos();
      },

      error: error => {

        console.error('ERROR AL GUARDAR PRODUCTO:', error);
        console.error('STATUS:', error.status);
        console.error('RESPUESTA:', error.error);

        alert('No se pudo guardar el producto.');
      }

    });
  }

  obtenerNombreCategoria(id: number): string {

    const categoria = this.categorias.find(
      categoria => categoria.id === id
    );

    return categoria?.name ?? 'Sin categoría';
  }

  get totalProductos(): number {
    return this.productos.length;
  }

  get productosActivos(): number {
    return this.productos.filter(
      producto => producto.state?.toLowerCase() === 'active'
    ).length;
  }

  get stockTotal(): number {
    return this.productos.reduce(
      (total, producto) =>
        total + Number(producto.stock || 0),
      0
    );
  }

  get productosAgotados(): number {
    return this.productos.filter(
      producto => Number(producto.stock) === 0
    ).length;
  }
}