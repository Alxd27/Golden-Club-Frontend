import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface Cliente {
  id: number;
  firstName: string;
  lastName: string;
}

interface Espacio {
  id: number;
  name: string;
  type: string;
  price: number;
  state: string;
}

interface Reserva {
  id: number;
  customerId: number;
  spaceId: number;
  reservationDate: string;
  startTime: string;
  endTime: string;
  total: number;
  state: string;
}

interface ReservaNueva {
  customerId: number | null;
  spaceId: number | null;
  reservationDate: string;
  startTime: string;
  endTime: string;
  total: number;
  state: string;
}

@Component({
  selector: 'app-reservas',
  imports: [FormsModule, DatePipe],
  templateUrl: './reservas.html',
  styleUrl: './reservas.css'
})
export class Reservas implements OnInit {

  reservas: Reserva[] = [];
  reservasFiltradas: Reserva[] = [];

  clientes: Cliente[] = [];
  espacios: Espacio[] = [];

  mostrarFormulario = false;

  nuevaReserva: ReservaNueva = {
    customerId: null,
    spaceId: null,
    reservationDate: '',
    startTime: '',
    endTime: '',
    total: 0,
    state: 'pending'
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.cargarClientes();
    this.cargarEspacios();
    this.cargarReservas();
  }


  cargarClientes(): void {
    this.api.get<Cliente[]>('api/Customers').subscribe({
      next: (data) => {
        this.clientes = data;
        console.log('✅ Clientes cargados para reservas:', data);
      },
      error: (error) => {
        console.error('❌ Error al cargar clientes:', error);
      }
    });
  }

  cargarEspacios(): void {
    this.api.get<Espacio[]>('api/Spaces').subscribe({
      next: (data) => {
        this.espacios = data;
        console.log('✅ Espacios cargados para reservas:', data);
      },
      error: (error) => {
        console.error('❌ Error al cargar espacios:', error);
      }
    });
  }

  cargarReservas(): void {
    this.api.get<Reserva[]>('api/Reservations').subscribe({
      next: (data) => {
        this.reservas = data;
        this.reservasFiltradas = data;

        console.log('✅ Reservas cargadas:', data);
      },
      error: (error) => {
        console.error('❌ Error al cargar reservas:', error);
      }
    });
  }
  obtenerNombreCliente(id: number): string {
    const cliente = this.clientes.find(c => c.id === id);

    if (!cliente) {
      return `Cliente #${id}`;
    }

    return `${cliente.firstName} ${cliente.lastName}`;
  }

  obtenerNombreEspacio(id: number): string {
    const espacio = this.espacios.find(e => e.id === id);

    if (!espacio) {
      return `Espacio #${id}`;
    }

    return espacio.name;
  }

  obtenerTipoEspacio(id: number): string {
    const espacio = this.espacios.find(e => e.id === id);

    if (!espacio) {
      return '';
    }

    return espacio.type;
  }


  buscarReserva(event: Event): void {
    const input = event.target as HTMLInputElement;
    const texto = input.value.toLowerCase();

    this.reservasFiltradas = this.reservas.filter(reserva =>
      String(reserva.id).includes(texto) ||
      this.obtenerNombreCliente(reserva.customerId)
        .toLowerCase()
        .includes(texto) ||
      this.obtenerNombreEspacio(reserva.spaceId)
        .toLowerCase()
        .includes(texto) ||
      reserva.state.toLowerCase().includes(texto)
    );
  }

  abrirFormulario(): void {
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;

    this.nuevaReserva = {
      customerId: null,
      spaceId: null,
      reservationDate: '',
      startTime: '',
      endTime: '',
      total: 0,
      state: 'pending'
    };
  }



  seleccionarEspacio(): void {
    const espacio = this.espacios.find(
      e => e.id === this.nuevaReserva.spaceId
    );

    if (espacio) {
      console.log('🏟️ Espacio seleccionado:', espacio);
      console.log('💰 Precio por hora:', espacio.price);

    
      this.nuevaReserva.total = espacio.price;
    }
  }
  guardarReserva(): void {

    console.log('🔥 SE EJECUTÓ guardarReserva()');
    console.log('📤 Datos enviados:', this.nuevaReserva);

    if (
      !this.nuevaReserva.customerId ||
      !this.nuevaReserva.spaceId ||
      !this.nuevaReserva.reservationDate ||
      !this.nuevaReserva.startTime ||
      !this.nuevaReserva.endTime ||
      this.nuevaReserva.total <= 0
    ) {
      alert('Completa todos los datos de la reserva.');
      return;
    }

    this.api.post<Reserva, ReservaNueva>(
      'api/Reservations',
      this.nuevaReserva
    ).subscribe({

      next: (reservaCreada) => {

        console.log('✅ RESERVA GUARDADA:', reservaCreada);

        alert('Reserva guardada correctamente 🎉');

        this.cerrarFormulario();

        this.cargarReservas();
      },

      error: (error) => {

        console.error('❌ ERROR AL GUARDAR RESERVA:', error);
        console.error('📌 Status:', error.status);
        console.error('📌 Respuesta:', error.error);

        alert(
          '❌ No se pudo guardar la reserva.\n' +
          'Revisa la consola del navegador.'
        );
      }
    });
  }
  get totalReservas(): number {
    return this.reservas.length;
  }

  get reservasPendientes(): number {
    return this.reservas.filter(
      reserva => reserva.state.toLowerCase() === 'pending'
    ).length;
  }

  get reservasConfirmadas(): number {
    return this.reservas.filter(
      reserva => reserva.state.toLowerCase() === 'confirmed'
    ).length;
  }

  get reservasCanceladas(): number {
    return this.reservas.filter(
      reserva => reserva.state.toLowerCase() === 'cancelled'
    ).length;
  }
}