import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface FidelizacionItem {
  id: number;
  customerId: number;
  customerName: string;
  cardNumber: string;
  points: number;
  level: string;
  state: string;
}

interface FidelizacionNueva {
  customerId: number | null;
  customerName: string;
  cardNumber: string;
  points: number;
  level: string;
  state: string;
}

@Component({
  selector: 'app-fidelizacion',
  imports: [FormsModule],
  templateUrl: './fidelizacion.html',
  styleUrl: './fidelizacion.css'
})
export class Fidelizacion implements OnInit {

  fidelizaciones: FidelizacionItem[] = [];
  fidelizacionesFiltradas: FidelizacionItem[] = [];

  mostrarFormulario = false;

  nuevaFidelizacion: FidelizacionNueva = {
    customerId: null,
    customerName: '',
    cardNumber: '',
    points: 0,
    level: 'Bronce',
    state: 'active'
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.cargarFidelizaciones();
  }

  cargarFidelizaciones(): void {
    this.api.get<FidelizacionItem[]>('api/Loyalty').subscribe({
      next: (data) => {
        this.fidelizaciones = data;
        this.fidelizacionesFiltradas = data;

        console.log('✅ Fidelizaciones cargadas:', data);
      },
      error: (error) => {
        console.error('❌ Error al cargar fidelizaciones:', error);
      }
    });
  }

  buscarFidelizacion(event: Event): void {
    const input = event.target as HTMLInputElement;
    const texto = input.value.toLowerCase();

    this.fidelizacionesFiltradas = this.fidelizaciones.filter(f =>
      f.customerName.toLowerCase().includes(texto) ||
      f.cardNumber.toLowerCase().includes(texto) ||
      f.level.toLowerCase().includes(texto)
    );
  }

  abrirFormulario(): void {
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;

    this.nuevaFidelizacion = {
      customerId: null,
      customerName: '',
      cardNumber: '',
      points: 0,
      level: 'Bronce',
      state: 'active'
    };
  }

  actualizarNivel(): void {
    const puntos = this.nuevaFidelizacion.points;

    if (puntos >= 2000) {
      this.nuevaFidelizacion.level = 'Oro';
    } else if (puntos >= 1000) {
      this.nuevaFidelizacion.level = 'Plata';
    } else {
      this.nuevaFidelizacion.level = 'Bronce';
    }
  }

  guardarFidelizacion(): void {

    console.log('🔥 SE EJECUTÓ guardarFidelizacion()');
    console.log('📤 Datos enviados:', this.nuevaFidelizacion);

    if (
      !this.nuevaFidelizacion.customerName ||
      !this.nuevaFidelizacion.cardNumber
    ) {
      alert('Completa el cliente y número de tarjeta.');
      return;
    }

    this.api.post<FidelizacionItem, FidelizacionNueva>(
      'api/Loyalty',
      this.nuevaFidelizacion
    ).subscribe({
      next: (fidelizacionCreada) => {

        console.log(
          '✅ FIDELIZACIÓN GUARDADA:',
          fidelizacionCreada
        );

        alert('Tarjeta de fidelización registrada 🎉');

        this.cerrarFormulario();
        this.cargarFidelizaciones();
      },

      error: (error) => {

        console.error(
          '❌ ERROR AL GUARDAR FIDELIZACIÓN:',
          error
        );

        console.error('📌 Status:', error.status);
        console.error('📌 Respuesta:', error.error);

        alert(
          '❌ No se pudo guardar la tarjeta.\nRevisa la consola del navegador.'
        );
      }
    });
  }

  get totalTarjetas(): number {
    return this.fidelizaciones.length;
  }

  get totalPuntos(): number {
    return this.fidelizaciones.reduce(
      (total, f) => total + f.points,
      0
    );
  }

  get clientesOro(): number {
    return this.fidelizaciones.filter(
      f => f.level.toLowerCase() === 'oro'
    ).length;
  }

  get clientesPlata(): number {
    return this.fidelizaciones.filter(
      f => f.level.toLowerCase() === 'plata'
    ).length;
  }
}