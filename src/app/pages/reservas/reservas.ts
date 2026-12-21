import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin, switchMap, of } from 'rxjs';
import { ApiService } from '../../services/api.service';

interface Cliente { id: number; firstName: string; lastName: string; }
interface Espacio { id: number; spaceTypeId: number; name: string; type: string; }
interface ReservaApi { id: number; customerId: number; reservationStatusId: number; startAt: string; endAt: string; }
interface Asignacion { reservationId: number; spaceId: number; unitPrice: number; }
interface Nombrado { id: number; name: string; }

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
    customerId: null, spaceId: null, reservationDate: '',
    startTime: '', endTime: '', total: 0, state: 'pending'
  };
}

@Component({
  selector: 'app-reservas',
  imports: [FormsModule, DatePipe],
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
      next: (data) => {
        this.clientes = data;
        this.cdr.markForCheck();
      },
      error: (error) => console.error('❌ Error al cargar clientes:', error)
    });
  }

  cargarEspacios(): void {
    forkJoin({
      tipos: this.api.get<Nombrado[]>('api/SpaceTypes'),
      espacios: this.api.get<Espacio[]>('api/Spaces')
    }).subscribe({
      next: ({ tipos, espacios }) => {
        this.espacios = espacios.map(e => ({
          ...e,
          type: tipos.find(t => t.id === e.spaceTypeId)?.name ?? ''
        }));
        this.cdr.markForCheck();
      },
      error: (error) => console.error('❌ Error al cargar espacios:', error)
    });
  }

  cargarReservas(): void {
    forkJoin({
      reservas: this.api.get<ReservaApi[]>('api/Reservations'),
      asignaciones: this.api.get<Asignacion[]>('api/ReservationSpaces'),
      estados: this.api.get<Nombrado[]>('api/ReservationStatuses')
    }).subscribe({
      next: ({ reservas, asignaciones, estados }) => {
        this.reservas = reservas.map(r => {
          const asignacion = asignaciones.find(a => a.reservationId === r.id);
          return {
            id: r.id,
            customerId: r.customerId,
            spaceId: asignacion?.spaceId ?? 0,
            reservationDate: r.startAt,
            startTime: this.hora(r.startAt),
            endTime: this.hora(r.endAt),
            total: asignacion?.unitPrice ?? 0,
            state: estados.find(e => e.id === r.reservationStatusId)?.name ?? ''
          };
        });
        this.reservasFiltradas = this.reservas;
        this.cdr.markForCheck();
      },
      error: (error) => console.error('❌ Error al cargar reservas:', error)
    });
  }

  private hora(fecha: string): string {
    return new Date(fecha).toLocaleTimeString('es-BO', {
      hour: '2-digit', minute: '2-digit', hour12: false
    });
  }

  // Busca el estado por nombre y, si no existe, lo crea
  private obtenerEstado(nombre: string) {
    return this.api.get<Nombrado[]>('api/ReservationStatuses').pipe(
      switchMap(estados => {
        const estado = estados.find(e => e.name === nombre);
        return estado
          ? of(estado)
          : this.api.post<Nombrado>('api/ReservationStatuses', {
              name: nombre, description: null, state: 'active'
            });
      })
    );
  }

  obtenerNombreCliente(id: number): string {
    const c = this.clientes.find(c => c.id === id);
    return c ? `${c.firstName} ${c.lastName}` : `Cliente #${id}`;
  }

  obtenerNombreEspacio(id: number): string {
    return this.espacios.find(e => e.id === id)?.name ?? `Espacio #${id}`;
  }

  obtenerTipoEspacio(id: number): string {
    return this.espacios.find(e => e.id === id)?.type ?? '';
  }

  buscarReserva(event: Event): void {
    const texto = (event.target as HTMLInputElement).value.toLowerCase();
    this.reservasFiltradas = this.reservas.filter(r =>
      String(r.id).includes(texto) ||
      this.obtenerNombreCliente(r.customerId).toLowerCase().includes(texto) ||
      this.obtenerNombreEspacio(r.spaceId).toLowerCase().includes(texto) ||
      r.state.toLowerCase().includes(texto)
    );
  }

  abrirFormulario(): void {
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.nuevaReserva = reservaVacia();
  }

  seleccionarEspacio(): void {
    // El total se escribe a mano porque el espacio no tiene precio
  }

  guardarReserva(): void {
    const n = this.nuevaReserva;

    if (!n.customerId || !n.spaceId || !n.reservationDate ||
        !n.startTime || !n.endTime || n.total <= 0) {
      alert('Completa todos los datos de la reserva.');
      return;
    }

    const inicio = new Date(`${n.reservationDate}T${n.startTime}`);
    const fin = new Date(`${n.reservationDate}T${n.endTime}`);

    if (fin <= inicio) {
      alert('La hora final debe ser mayor a la inicial.');
      return;
    }

    this.obtenerEstado(n.state).pipe(
      switchMap(estado =>
        this.api.post<ReservaApi>('api/Reservations', {
          customerId: n.customerId,
          reservationStatusId: estado.id,
          startAt: inicio.toISOString(),
          endAt: fin.toISOString(),
          notes: null
        })
      ),
      switchMap(reserva =>
        this.api.post('api/ReservationSpaces', {
          reservationId: reserva.id,
          spaceId: n.spaceId,
          unitPrice: n.total
        })
      )
    ).subscribe({
      next: () => {
        alert('Reserva guardada correctamente 🎉');
        this.cerrarFormulario();
        this.cargarReservas();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('❌ Error al guardar reserva:', error.status, error.error);
        alert('No se pudo guardar la reserva. Revisa la consola.');
      }
    });
  }

  get totalReservas(): number {
    return this.reservas.length;
  }

  get reservasPendientes(): number {
    return this.reservas.filter(r => r.state === 'pending').length;
  }

  get reservasConfirmadas(): number {
    return this.reservas.filter(r => r.state === 'confirmed').length;
  }

  get reservasCanceladas(): number {
    return this.reservas.filter(r => r.state === 'cancelled').length;
  }
}