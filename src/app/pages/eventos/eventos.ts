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

interface Paquete {
  id: number;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  state: string;
}

interface EstadoReserva {
  id: number;
  name: string;
  description?: string;
  state?: string;
}

interface ReservaApi {
  id: number;
  customerId: number;
  reservationStatusId: number;
  startAt: string;
  endAt: string;
  notes?: string | null;
}

interface EventoApi {
  id: number;
  reservationId: number;
  packageId: number;
  eventName: string;
  eventDate: string;
  expectedGuests: number;
  specialNotes: string;
  state: string;
}

interface Evento {
  id: number;
  reservationId: number;
  customerId: number;
  packageId: number;
  name: string;
  customerName: string;
  packageName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  guests: number;
  total: number;
  description: string;
  state: string;
}

interface EventoNuevo {
  customerId: number | null;
  packageId: number | null;
  name: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  guests: number;
  description: string;
  state: string;
}

interface PaqueteNuevo {
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  state: string;
}

function eventoVacio(): EventoNuevo {
  return {
    customerId: null,
    packageId: null,
    name: '',
    eventDate: '',
    startTime: '',
    endTime: '',
    guests: 0,
    description: '',
    state: 'pending'
  };
}

@Component({
  selector: 'app-eventos',
  imports: [
    FormsModule,
    DatePipe,
    DecimalPipe
  ],
  templateUrl: './eventos.html',
  styleUrl: './eventos.css'
})
export class Eventos implements OnInit {

  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  clientes: Cliente[] = [];

  paquetes: Paquete[] = [];

  estadosReserva: EstadoReserva[] = [];

  reservas: ReservaApi[] = [];

  eventos: Evento[] = [];

  eventosFiltrados: Evento[] = [];

  mostrarFormulario = false;

  cargandoPaquetes = false;

  nuevoEvento: EventoNuevo = eventoVacio();

  private readonly paquetesBase: PaqueteNuevo[] = [
    {
      name: 'Cumpleaños Básico',
      description: 'Paquete básico para cumpleaños',
      durationMinutes: 120,
      price: 300,
      state: 'active'
    },
    {
      name: 'Cumpleaños Premium',
      description: 'Paquete premium para cumpleaños',
      durationMinutes: 180,
      price: 500,
      state: 'active'
    },
    {
      name: 'Evento Especial',
      description: 'Paquete para eventos especiales',
      durationMinutes: 240,
      price: 800,
      state: 'active'
    }
  ];

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {

    this.cargarClientes();

    this.cargarEstadosReserva();

    this.cargarPaquetes();

    this.cargarReservas();

    this.cargarEventos();

  }

  private normalizarArray<T>(respuesta: any): T[] {

    if (Array.isArray(respuesta)) {
      return respuesta;
    }

    if (Array.isArray(respuesta?.data)) {
      return respuesta.data;
    }

    if (Array.isArray(respuesta?.items)) {
      return respuesta.items;
    }

    return [];
  }

  cargarClientes(): void {

    this.api.get<any>('api/Customers').subscribe({

      next: data => {

        this.clientes =
          this.normalizarArray<Cliente>(data);

        this.cdr.detectChanges();

        console.log(
          'CLIENTES:',
          this.clientes
        );

      },

      error: error => {

        console.error(
          'ERROR AL CARGAR CLIENTES:',
          error
        );

      }

    });
  }

  cargarPaquetes(): void {

    this.cargandoPaquetes = true;

    this.api.get<any>('api/Packages').subscribe({

      next: data => {

        const paquetes =
          this.normalizarArray<Paquete>(data);

        console.log(
          'PAQUETES DEL BACKEND:',
          paquetes
        );

        if (paquetes.length > 0) {

          this.paquetes = paquetes.filter(
            paquete =>
              paquete.state?.toLowerCase() !== 'inactive'
          );

          this.cargandoPaquetes = false;

          this.cdr.detectChanges();

          return;
        }

        console.log(
          'No existen paquetes. Creando paquetes base...'
        );

        this.crearPaquetesBase();

      },

      error: error => {

        console.error(
          'ERROR AL CARGAR PAQUETES:',
          error
        );

        this.cargandoPaquetes = false;

        alert(
          'No se pudieron cargar los paquetes. Verifica que el backend esté ejecutándose.'
        );

      }

    });
  }

  private crearPaquetesBase(): void {

    const solicitudes = this.paquetesBase.map(
      paquete =>
        this.api.post<Paquete, PaqueteNuevo>(
          'api/Packages',
          paquete
        )
    );

    forkJoin(solicitudes).subscribe({

      next: paquetes => {

        this.paquetes = paquetes;

        this.cargandoPaquetes = false;

        console.log(
          'PAQUETES CREADOS:',
          this.paquetes
        );

        this.cdr.detectChanges();

      },

      error: error => {

        this.cargandoPaquetes = false;

        console.error(
          'ERROR AL CREAR PAQUETES:',
          error
        );

        console.error(
          'RESPUESTA:',
          error.error
        );

        alert(
          'No se pudieron crear los paquetes.'
        );

      }

    });
  }

  cargarEstadosReserva(): void {

    this.api.get<any>(
      'api/ReservationStatuses'
    ).subscribe({

      next: data => {

        this.estadosReserva =
          this.normalizarArray<EstadoReserva>(data);

        console.log(
          'ESTADOS DE RESERVA:',
          this.estadosReserva
        );

        this.cdr.detectChanges();

      },

      error: error => {

        console.error(
          'ERROR AL CARGAR ESTADOS DE RESERVA:',
          error
        );

      }

    });
  }

  cargarReservas(): void {

    this.api.get<any>(
      'api/Reservations'
    ).subscribe({

      next: data => {

        this.reservas =
          this.normalizarArray<ReservaApi>(data);

        this.cdr.detectChanges();

      },

      error: error => {

        console.error(
          'ERROR AL CARGAR RESERVAS:',
          error
        );

      }

    });
  }

  cargarEventos(): void {

    this.api.get<any>(
      'api/EventReservations'
    ).subscribe({

      next: data => {

        const eventosApi =
          this.normalizarArray<EventoApi>(data);

        this.eventos =
          eventosApi.map(evento => {

            const reserva =
              this.reservas.find(
                item =>
                  item.id === evento.reservationId
              );

            const cliente =
              this.clientes.find(
                item =>
                  item.id === reserva?.customerId
              );

            const paquete =
              this.paquetes.find(
                item =>
                  item.id === evento.packageId
              );

            let startTime = '';
            let endTime = '';

            if (reserva) {

              const inicio =
                new Date(reserva.startAt);

              const fin =
                new Date(reserva.endAt);

              startTime =
                inicio.toTimeString().slice(0, 5);

              endTime =
                fin.toTimeString().slice(0, 5);
            }

            return {
              id: evento.id,

              reservationId:
                evento.reservationId,

              customerId:
                reserva?.customerId ?? 0,

              packageId:
                evento.packageId,

              name:
                evento.eventName,

              customerName:
                cliente
                  ? `${cliente.firstName} ${cliente.lastName}`
                  : 'Cliente no encontrado',

              packageName:
                paquete?.name ??
                'Paquete no encontrado',

              eventDate:
                evento.eventDate,

              startTime,

              endTime,

              guests:
                evento.expectedGuests,

              total:
                paquete?.price ?? 0,

              description:
                evento.specialNotes ?? '',

              state:
                evento.state
            };

          });

        this.eventosFiltrados =
          [...this.eventos];

        this.cdr.detectChanges();

        console.log(
          'EVENTOS:',
          this.eventos
        );

      },

      error: error => {

        console.error(
          'ERROR AL CARGAR EVENTOS:',
          error
        );

      }

    });
  }

  buscarEvento(event: Event): void {

    const texto =
      (event.target as HTMLInputElement)
        .value
        .toLowerCase()
        .trim();

    if (!texto) {

      this.eventosFiltrados =
        [...this.eventos];

      return;
    }

    this.eventosFiltrados =
      this.eventos.filter(evento =>

        evento.name
          .toLowerCase()
          .includes(texto)

        ||

        evento.customerName
          .toLowerCase()
          .includes(texto)

        ||

        evento.packageName
          .toLowerCase()
          .includes(texto)

        ||

        evento.state
          .toLowerCase()
          .includes(texto)

      );
  }

  abrirFormulario(): void {

    this.nuevoEvento =
      eventoVacio();

    this.mostrarFormulario =
      true;

  }

  cerrarFormulario(): void {

    this.mostrarFormulario =
      false;

    this.nuevoEvento =
      eventoVacio();

  }

  private obtenerEstadoPendiente(): number | null {

    if (
      !this.estadosReserva ||
      this.estadosReserva.length === 0
    ) {
      return null;
    }

    const pendiente =
      this.estadosReserva.find(
        estado => {

          const nombre =
            estado.name
              ?.toLowerCase()
              .trim();

          return (
            nombre === 'pending' ||
            nombre === 'pendiente'
          );

        }
      );

    if (pendiente) {
      return pendiente.id;
    }

    return this.estadosReserva[0]?.id ?? null;
  }

  guardarEvento(): void {

    if (this.cargandoPaquetes) {

      alert(
        'Espera un momento mientras se cargan los paquetes.'
      );

      return;
    }

    if (this.paquetes.length === 0) {

      alert(
        'No hay paquetes disponibles.'
      );

      return;
    }

    if (
      this.nuevoEvento.customerId === null ||
      this.nuevoEvento.packageId === null ||
      !this.nuevoEvento.name.trim() ||
      !this.nuevoEvento.eventDate ||
      !this.nuevoEvento.startTime ||
      !this.nuevoEvento.endTime ||
      this.nuevoEvento.guests <= 0
    ) {

      alert(
        'Completa todos los datos del evento.'
      );

      return;
    }

    const paquete =
      this.paquetes.find(
        item =>
          item.id === this.nuevoEvento.packageId
      );

    if (!paquete) {

      alert(
        'El paquete seleccionado no es válido.'
      );

      return;
    }

    const estadoId =
      this.obtenerEstadoPendiente();

    if (estadoId === null) {

      alert(
        'No se encontró un estado de reserva válido.'
      );

      return;
    }

    const inicio =
      new Date(
        `${this.nuevoEvento.eventDate}T${this.nuevoEvento.startTime}:00`
      );

    const fin =
      new Date(
        `${this.nuevoEvento.eventDate}T${this.nuevoEvento.endTime}:00`
      );

    if (
      isNaN(inicio.getTime()) ||
      isNaN(fin.getTime())
    ) {

      alert(
        'La fecha u hora no es válida.'
      );

      return;
    }

    if (fin <= inicio) {

      alert(
        'La hora de finalización debe ser posterior a la hora de inicio.'
      );

      return;
    }

    const reserva = {

      customerId:
        this.nuevoEvento.customerId,

      reservationStatusId:
        estadoId,

      startAt:
        inicio.toISOString(),

      endAt:
        fin.toISOString(),

      notes:
        this.nuevoEvento.description.trim()

    };

    console.log(
      'ENVIANDO RESERVA:',
      reserva
    );

    this.api.post<any, typeof reserva>(
      'api/Reservations',
      reserva
    ).subscribe({

      next: reservaCreada => {

        console.log(
          'RESERVA CREADA:',
          reservaCreada
        );

        if (!reservaCreada?.id) {

          alert(
            'La reserva se creó, pero no se recibió el ID.'
          );

          return;
        }

        const evento = {

          reservationId:
            reservaCreada.id,

          packageId:
            paquete.id,

          eventName:
            this.nuevoEvento.name.trim(),

          eventDate:
            this.nuevoEvento.eventDate,

          expectedGuests:
            this.nuevoEvento.guests,

          specialNotes:
            this.nuevoEvento.description.trim(),

          state:
            this.nuevoEvento.state

        };

        console.log(
          'ENVIANDO EVENTO:',
          evento
        );

        this.api.post<any, typeof evento>(
          'api/EventReservations',
          evento
        ).subscribe({

          next: respuesta => {

            console.log(
              'EVENTO CREADO CORRECTAMENTE:',
              respuesta
            );

            alert(
              'Evento guardado correctamente 🎉'
            );

            this.cerrarFormulario();

            this.cargarDatos();

          },

          error: error => {

            console.error(
              'ERROR AL GUARDAR EVENTO:',
              error
            );

            console.error(
              'STATUS:',
              error.status
            );

            console.error(
              'RESPUESTA:',
              error.error
            );

            alert(
              'No se pudo registrar el evento.'
            );

          }

        });

      },

      error: error => {

        console.error(
          'ERROR AL CREAR RESERVA:',
          error
        );

        console.error(
          'STATUS:',
          error.status
        );

        console.error(
          'RESPUESTA:',
          error.error
        );

        alert(
          'No se pudo crear la reserva.'
        );

      }

    });
  }

  obtenerNombreCliente(id: number): string {

    const cliente =
      this.clientes.find(
        item =>
          item.id === id
      );

    return cliente
      ? `${cliente.firstName} ${cliente.lastName}`
      : 'Cliente no encontrado';
  }

  obtenerNombrePaquete(id: number): string {

    const paquete =
      this.paquetes.find(
        item =>
          item.id === id
      );

    return paquete
      ? paquete.name
      : 'Paquete no encontrado';
  }

  get totalEventos(): number {
    return this.eventos.length;
  }

  get eventosPendientes(): number {

    return this.eventos.filter(
      evento =>
        evento.state?.toLowerCase() === 'pending'
    ).length;

  }

  get eventosConfirmados(): number {

    return this.eventos.filter(
      evento =>
        evento.state?.toLowerCase() === 'confirmed'
    ).length;

  }

  get ingresosEventos(): number {

    return this.eventos

      .filter(
        evento =>
          evento.state?.toLowerCase() === 'confirmed'
      )

      .reduce(
        (total, evento) =>
          total + Number(evento.total || 0),
        0
      );

  }
}