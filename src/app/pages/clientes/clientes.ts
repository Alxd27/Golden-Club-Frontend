import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface Cliente {
  id: number;
  userId: number | null;
  firstName: string;
  lastName: string;
  documentNumber: string;
  phone: string;
  email: string;
  state: string;
}

interface ClienteNuevo {
  userId: number | null;
  firstName: string;
  lastName: string;
  documentNumber: string;
  phone: string;
  email: string;
  state: string;
}

@Component({
  selector: 'app-clientes',
  imports: [FormsModule],
  templateUrl: './clientes.html',
  styleUrl: './clientes.css'
})
export class Clientes implements OnInit {
  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  clientes: Cliente[] = [];
  clientesFiltrados: Cliente[] = [];

  mostrarFormulario = false;
  editando = false;
  clienteEditandoId: number | null = null;

  nuevoCliente: ClienteNuevo = this.clienteVacio();

  ngOnInit(): void {
    this.cargarClientes();
  }

  private clienteVacio(): ClienteNuevo {
    return {
      userId: null,
      firstName: '',
      lastName: '',
      documentNumber: '',
      phone: '',
      email: '',
      state: 'active'
    };
  }

  cargarClientes(): void {
    this.api.get<any>('api/Customers').subscribe({
      next: (respuesta) => {
        console.log('CLIENTES RECIBIDOS:', respuesta);

        let datos: Cliente[] = [];

        if (Array.isArray(respuesta)) {
          datos = respuesta;
        } else if (Array.isArray(respuesta?.data)) {
          datos = respuesta.data;
        } else if (Array.isArray(respuesta?.items)) {
          datos = respuesta.items;
        }

        this.clientes = [...datos];
        this.clientesFiltrados = [...datos];

        console.log('TOTAL CLIENTES EN ANGULAR:', this.clientes.length);

        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('ERROR AL CARGAR CLIENTES:', error);
        this.clientes = [];
        this.clientesFiltrados = [];
        this.cdr.detectChanges();
      }
    });
  }

  buscarCliente(event: Event): void {
    const texto = (event.target as HTMLInputElement).value
      .toLowerCase()
      .trim();

    if (!texto) {
      this.clientesFiltrados = [...this.clientes];
      return;
    }

    this.clientesFiltrados = this.clientes.filter(cliente =>
      `${cliente.firstName} ${cliente.lastName}`
        .toLowerCase()
        .includes(texto) ||
      (cliente.documentNumber ?? '').toLowerCase().includes(texto) ||
      (cliente.phone ?? '').toLowerCase().includes(texto) ||
      (cliente.email ?? '').toLowerCase().includes(texto)
    );
  }

  abrirFormulario(): void {
    this.editando = false;
    this.clienteEditandoId = null;
    this.nuevoCliente = this.clienteVacio();
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.editando = false;
    this.clienteEditandoId = null;
    this.nuevoCliente = this.clienteVacio();
  }

  editarCliente(cliente: Cliente): void {
    this.editando = true;
    this.clienteEditandoId = cliente.id;

    this.nuevoCliente = {
      userId: cliente.userId,
      firstName: cliente.firstName,
      lastName: cliente.lastName,
      documentNumber: cliente.documentNumber,
      phone: cliente.phone,
      email: cliente.email,
      state: cliente.state
    };

    this.mostrarFormulario = true;
  }

  guardarCliente(): void {
    if (
      !this.nuevoCliente.firstName.trim() ||
      !this.nuevoCliente.lastName.trim() ||
      !this.nuevoCliente.documentNumber.trim() ||
      !this.nuevoCliente.email.trim()
    ) {
      alert('Completa nombre, apellido, documento y correo.');
      return;
    }

    if (this.editando && this.clienteEditandoId !== null) {
      this.api.put(
        `api/Customers/${this.clienteEditandoId}`,
        this.nuevoCliente
      ).subscribe({
        next: () => {
          alert('Cliente actualizado correctamente 🎉');
          this.cerrarFormulario();
          this.cargarClientes();
        },
        error: (error) => {
          console.error('ERROR AL ACTUALIZAR CLIENTE:', error);

          if (error.status === 500) {
            alert('El número de documento ya está registrado.');
          } else {
            alert('No se pudo actualizar el cliente.');
          }
        }
      });

      return;
    }

    this.api.post<Cliente, ClienteNuevo>(
      'api/Customers',
      this.nuevoCliente
    ).subscribe({
      next: (clienteCreado) => {
        console.log('CLIENTE GUARDADO:', clienteCreado);

        alert('Cliente guardado correctamente 🎉');

        this.cerrarFormulario();
        this.cargarClientes();
      },
      error: (error) => {
        console.error('ERROR AL GUARDAR CLIENTE:', error);

        if (error.status === 500) {
          alert('Ese número de documento ya está registrado.');
        } else {
          alert('No se pudo guardar el cliente.');
        }
      }
    });
  }

  eliminarCliente(cliente: Cliente): void {
    const nombre = `${cliente.firstName} ${cliente.lastName}`;

    const confirmar = confirm(
      `¿Seguro que quieres eliminar al cliente ${nombre}?`
    );

    if (!confirmar) {
      return;
    }

    this.api.delete(`api/Customers/${cliente.id}`).subscribe({
      next: () => {
        alert('Cliente eliminado correctamente 🗑️');
        this.cargarClientes();
      },
      error: (error) => {
        console.error('ERROR AL ELIMINAR CLIENTE:', error);
        alert('No se pudo eliminar el cliente.');
      }
    });
  }

  get totalClientes(): number {
    return this.clientes.length;
  }

  get clientesActivos(): number {
    return this.clientes.filter(
      cliente => cliente.state?.toLowerCase() === 'active'
    ).length;
  }

  get clientesFidelizados(): number {
    return 0;
  }
}