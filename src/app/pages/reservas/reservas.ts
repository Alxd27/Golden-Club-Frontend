import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../services/api.service';

interface Cliente {
  id: number;
  firstName: string;
  lastName: string;
}

interface Espacio {
  id: number;
  spaceTypeId: number;
  name: string;
  type: string;
}

interface ReservaApi {
  id: number;
  customerId: number;
  reservationStatusId: number;
  startAt: string;
  endAt: string;
}

interface Asignacion {
  reservationId: number;
  spaceId: number;
  unitPrice: number;
}

interface Nombrado {
  id: number;
  name: string;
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

function reservaVacia(): ReservaNueva {
  return {
    customerId: null,
    spaceId: null,
    reservationDate: '',
    startTime: '',
    endTime: '',
    total: 0,
    state: 'pending'
  };
}

@Component({
  selector: 'app-reservas',
  imports: [FormsModule, DatePipe, DecimalPipe],
  templateUrl: './reservas.html',
  styleUrl: './reservas.css'
})
export class Reservas implements OnInit {
  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  reservas: Reserva[] = [];
  reservasFiltradas: Reserva[] = [];
  clientes: Cliente[] = [];
  espacios: Espacio[] = [];

  mostrarFormulario = false;

  nuevaReserva = reservaVacia();

  ngOnInit(): void {
    this.cargarClientes();
    this.cargarEspacios();
    this.cargarReservas();
  }

  cargarClientes(): void {
    this.api.get<Cliente[]>('api/Customers').subscribe({
      next: data => {
        this.clientes = data;
        this.cdr.markForCheck();
      },
      error: error => {
        console.error('Error al cargar clientes:', error);
      }
    });
  }

  cargarEspacios(): void {
    forkJoin({
      tipos: this.api.get<Nombrado[]>('api/SpaceTypes'),
      espacios: this.api.get<Espacio[]>('api/Spaces')
    }).subscribe({
      next: ({ tipos, espacios }) => {
        this.espacios = espacios.map(espacio => ({
          ...espacio,
          type:
            tipos.find(tipo => tipo.id === espacio.spaceTypeId)?.name ??
            'Sin tipo'
        }));

        this.cdr.markForCheck();
      },
      error: error => {
        console.error('Error al cargar espacios:', error);
      }
    });
  }

  cargarReservas(): void {
    forkJoin({
      reservas: this.api.get<ReservaApi[]>('api/Reservations'),
      asignaciones: this.api.get<Asignacion[]>('api/ReservationSpaces'),
      estados: this.api.get<Nombrado[]>('api/ReservationStatuses')
    }).subscribe({
      next: ({ reservas, asignaciones, estados }) => {
        this.reservas = reservas.map(reserva => {
          const asignacion = asignaciones.find(
            item => item.reservationId === reserva.id
          );

          const estado = estados.find(
            item => item.id === reserva.reservationStatusId
          );

          const inicio = new Date(reserva.startAt);
          const fin = new Date(reserva.endAt);

          return {
            id: reserva.id,
            customerId: reserva.customerId,
            spaceId: asignacion?.spaceId ?? 0,
            reservationDate: reserva.startAt,
            startTime: inicio.toTimeString().slice(0, 5),
            endTime: fin.toTimeString().slice(0, 5),
            total: asignacion?.unitPrice ?? 0,
            state: estado?.name ?? 'pending'
          };
        });

        this.reservasFiltradas = this.reservas;
        this.cdr.markForCheck();
      },
      error: error => {
        console.error('Error al cargar reservas:', error);
      }
    });
  }

  buscarReserva(event: Event): void {
    const texto = (event.target as HTMLInputElement).value.toLowerCase();

    this.reservasFiltradas = this.reservas.filter(reserva => {
      const cliente = this.clientes.find(
        item => item.id === reserva.customerId
      );

      const espacio = this.espacios.find(
        item => item.id === reserva.spaceId
      );

      const nombreCliente = cliente
        ? `${cliente.firstName} ${cliente.lastName}`.toLowerCase()
        : '';

      const nombreEspacio = espacio
        ? `${espacio.name} ${espacio.type}`.toLowerCase()
        : '';

      return (
        nombreCliente.includes(texto) ||
        nombreEspacio.includes(texto) ||
        reserva.state.toLowerCase().includes(texto)
      );
    });
  }

  abrirFormulario(): void {
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.nuevaReserva = reservaVacia();
  }

  guardarReserva(): void {
    if (
      !this.nuevaReserva.customerId ||
      !this.nuevaReserva.spaceId ||
      !this.nuevaReserva.reservationDate ||
      !this.nuevaReserva.startTime ||
      !this.nuevaReserva.endTime
    ) {
      alert('Completa todos los datos de la reserva.');
      return;
    }

    const startAt = `${this.nuevaReserva.reservationDate}T${this.nuevaReserva.startTime}:00`;
    const endAt = `${this.nuevaReserva.reservationDate}T${this.nuevaReserva.endTime}:00`;

    const reservation = {
      customerId: this.nuevaReserva.customerId,
      reservationStatusId: 1,
      startAt,
      endAt
    };

    this.api.post('api/Reservations', reservation).subscribe({
      next: (reservaCreada: any) => {
        const reservationId = reservaCreada.id;

        const asignacion = {
          reservationId,
          spaceId: this.nuevaReserva.spaceId,
          unitPrice: this.nuevaReserva.total
        };

        this.api.post('api/ReservationSpaces', asignacion).subscribe({
          next: () => {
            alert('Reserva guardada correctamente 🎉');
            this.cerrarFormulario();
            this.cargarReservas();
          },
          error: error => {
            console.error('Error al asignar espacio:', error);
            alert('La reserva se creó, pero no se pudo asignar el espacio.');
          }
        });
      },
      error: error => {
        console.error('Error al guardar reserva:', error);
        alert('No se pudo guardar la reserva.');
      }
    });
  }

  obtenerNombreCliente(id: number): string {
    const cliente = this.clientes.find(item => item.id === id);

    return cliente
      ? `${cliente.firstName} ${cliente.lastName}`
      : 'Cliente no encontrado';
  }

  obtenerNombreEspacio(id: number): string {
    const espacio = this.espacios.find(item => item.id === id);

    return espacio
      ? `${espacio.name} - ${espacio.type}`
      : 'Espacio no encontrado';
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

  get ingresosReservas(): number {
    return this.reservas
      .filter(reserva => reserva.state.toLowerCase() === 'confirmed')
      .reduce((total, reserva) => total + reserva.total, 0);
  }
}