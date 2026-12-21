import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface Evento {
  id: number;
  name: string;
  description: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  packageName: string;
  customerName: string;
  guests: number;
  total: number;
  state: string;
}

interface EventoNuevo {
  name: string;
  description: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  packageName: string;
  customerName: string;
  guests: number;
  total: number;
  state: string;
}

@Component({
  selector: 'app-eventos',
  imports: [FormsModule],
  templateUrl: './eventos.html',
  styleUrl: './eventos.css'
})
export class Eventos implements OnInit {

  eventos: Evento[] = [];
  eventosFiltrados: Evento[] = [];

  mostrarFormulario = false;

  nuevoEvento: EventoNuevo = {
    name: '',
    description: '',
    eventDate: '',
    startTime: '',
    endTime: '',
    packageName: '',
    customerName: '',
    guests: 1,
    total: 0,
    state: 'pending'
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.cargarEventos();
  }

  // =========================
  // CARGAR EVENTOS
  // =========================

  cargarEventos(): void {

    this.api.get<Evento[]>('api/Events').subscribe({

      next: (data) => {

        this.eventos = data;
        this.eventosFiltrados = data;

        console.log('✅ Eventos cargados:', data);

      },

      error: (error) => {

        console.error('❌ Error al cargar eventos:', error);

      }

    });

  }

  // =========================
  // BUSCAR
  // =========================

  buscarEvento(event: Event): void {

    const input = event.target as HTMLInputElement;
    const texto = input.value.toLowerCase();

    this.eventosFiltrados = this.eventos.filter(evento =>

      evento.name.toLowerCase().includes(texto) ||

      evento.packageName.toLowerCase().includes(texto) ||

      evento.customerName.toLowerCase().includes(texto) ||

      evento.state.toLowerCase().includes(texto)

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

    this.nuevoEvento = {

      name: '',
      description: '',
      eventDate: '',
      startTime: '',
      endTime: '',
      packageName: '',
      customerName: '',
      guests: 1,
      total: 0,
      state: 'pending'

    };

  }

  // =========================
  // GUARDAR
  // =========================

  guardarEvento(): void {

    console.log('🔥 SE EJECUTÓ guardarEvento()');

    console.log(
      '📤 Datos enviados al backend:',
      this.nuevoEvento
    );

    if (

      !this.nuevoEvento.name ||

      !this.nuevoEvento.eventDate ||

      !this.nuevoEvento.startTime ||

      !this.nuevoEvento.endTime ||

      !this.nuevoEvento.customerName ||

      !this.nuevoEvento.packageName ||

      this.nuevoEvento.guests <= 0 ||

      this.nuevoEvento.total <= 0

    ) {

      alert('Completa todos los datos del evento.');

      return;

    }

    this.api.post<Evento, EventoNuevo>(

      'api/Events',

      this.nuevoEvento

    ).subscribe({

      next: (eventoCreado) => {

        console.log(
          '✅ EVENTO GUARDADO:',
          eventoCreado
        );

        alert(
          'Evento guardado correctamente 🎉'
        );

        this.cerrarFormulario();

        this.cargarEventos();

      },

      error: (error) => {

        console.error(
          '❌ ERROR AL GUARDAR EVENTO:',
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
          '❌ No se pudo guardar el evento.\n' +
          'Revisa la consola del navegador.'
        );

      }

    });

  }

  // =========================
  // ESTADÍSTICAS
  // =========================

  get totalEventos(): number {

    return this.eventos.length;

  }

  get eventosPendientes(): number {

    return this.eventos.filter(

      evento =>
        evento.state.toLowerCase() === 'pending'

    ).length;

  }

  get eventosConfirmados(): number {

    return this.eventos.filter(

      evento =>
        evento.state.toLowerCase() === 'confirmed'

    ).length;

  }

  get ingresosEventos(): number {

    return this.eventos

      .filter(
        evento =>
          evento.state.toLowerCase() === 'confirmed'
      )

      .reduce(
        (total, evento) =>
          total + evento.total,
        0
      );

  }

}