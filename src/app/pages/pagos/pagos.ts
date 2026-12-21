import { Component, OnInit } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface PagoItem {
  id: number;
  customerId: number;
  customerName: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  description: string;
  state: string;
}

interface PagoNuevo {
  customerId: number | null;
  customerName: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  description: string;
  state: string;
}

@Component({
  selector: 'app-pagos',
 imports: [FormsModule, DatePipe, DecimalPipe],
  templateUrl: './pagos.html',
  styleUrl: './pagos.css'
})
export class Pagos implements OnInit {

  pagos: PagoItem[] = [];
  pagosFiltrados: PagoItem[] = [];

  mostrarFormulario = false;

  nuevoPago: PagoNuevo = {
    customerId: null,
    customerName: '',
    amount: 0,
    paymentMethod: 'Efectivo',
    paymentDate: '',
    description: '',
    state: 'completed'
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.cargarPagos();
  }

  cargarPagos(): void {
    this.api.get<PagoItem[]>('api/Payments').subscribe({
      next: (data) => {
        this.pagos = data;
        this.pagosFiltrados = data;

        console.log('✅ Pagos cargados:', data);
      },
      error: (error) => {
        console.error('❌ Error al cargar pagos:', error);
      }
    });
  }

  buscarPago(event: Event): void {
    const input = event.target as HTMLInputElement;
    const texto = input.value.toLowerCase();

    this.pagosFiltrados = this.pagos.filter(pago =>
      String(pago.id).includes(texto) ||
      pago.customerName.toLowerCase().includes(texto) ||
      pago.paymentMethod.toLowerCase().includes(texto) ||
      pago.state.toLowerCase().includes(texto)
    );
  }

  abrirFormulario(): void {
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;

    this.nuevoPago = {
      customerId: null,
      customerName: '',
      amount: 0,
      paymentMethod: 'Efectivo',
      paymentDate: '',
      description: '',
      state: 'completed'
    };
  }

  guardarPago(): void {

    console.log('🔥 SE EJECUTÓ guardarPago()');
    console.log('📤 Datos enviados:', this.nuevoPago);

    if (
      !this.nuevoPago.customerName ||
      this.nuevoPago.amount <= 0 ||
      !this.nuevoPago.paymentDate ||
      !this.nuevoPago.paymentMethod
    ) {
      alert('Completa todos los datos del pago.');
      return;
    }

    this.api.post<PagoItem, PagoNuevo>(
      'api/Payments',
      this.nuevoPago
    ).subscribe({
      next: (pagoCreado) => {

        console.log('✅ PAGO GUARDADO:', pagoCreado);

        alert('Pago registrado correctamente 🎉');

        this.cerrarFormulario();
        this.cargarPagos();
      },

      error: (error) => {

        console.error('❌ ERROR AL GUARDAR PAGO:', error);
        console.error('📌 Status:', error.status);
        console.error('📌 Respuesta:', error.error);

        alert(
          '❌ No se pudo guardar el pago.\nRevisa la consola del navegador.'
        );
      }
    });
  }

  get totalPagos(): number {
    return this.pagos.length;
  }

  get pagosCompletados(): number {
    return this.pagos.filter(
      pago => pago.state.toLowerCase() === 'completed'
    ).length;
  }

  get pagosPendientes(): number {
    return this.pagos.filter(
      pago => pago.state.toLowerCase() === 'pending'
    ).length;
  }

  get totalIngresos(): number {
    return this.pagos
      .filter(pago => pago.state.toLowerCase() === 'completed')
      .reduce((total, pago) => total + pago.amount, 0);
  }
}