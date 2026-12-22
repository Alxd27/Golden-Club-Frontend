import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private readonly api = inject(ApiService);

  totalClientes = signal(0);
  totalEspacios = signal(0);
  totalReservas = signal(0);
  totalIngresos = signal(0);

  ngOnInit(): void {
    console.log('DASHBOARD INICIADO');
    this.cargarDashboard();
  }

  cargarDashboard(): void {

    this.api.get<any>('api/Customers').subscribe({
      next: data => {

        let clientes: any[] = [];

        if (Array.isArray(data)) {
          clientes = data;
        } else if (Array.isArray(data?.data)) {
          clientes = data.data;
        } else if (Array.isArray(data?.items)) {
          clientes = data.items;
        }

        this.totalClientes.set(clientes.length);

        console.log(
          'TOTAL CLIENTES DASHBOARD:',
          this.totalClientes()
        );
      },

      error: error => {
        console.error('ERROR DASHBOARD CLIENTES:', error);
      }
    });


    this.api.get<any>('api/Spaces').subscribe({
      next: data => {

        let espacios: any[] = [];

        if (Array.isArray(data)) {
          espacios = data;
        } else if (Array.isArray(data?.data)) {
          espacios = data.data;
        } else if (Array.isArray(data?.items)) {
          espacios = data.items;
        }

        this.totalEspacios.set(espacios.length);

        console.log(
          'TOTAL ESPACIOS DASHBOARD:',
          this.totalEspacios()
        );
      },

      error: error => {
        console.error('ERROR DASHBOARD ESPACIOS:', error);
      }
    });


    this.api.get<any>('api/Reservations').subscribe({
      next: data => {

        let reservas: any[] = [];

        if (Array.isArray(data)) {
          reservas = data;
        } else if (Array.isArray(data?.data)) {
          reservas = data.data;
        } else if (Array.isArray(data?.items)) {
          reservas = data.items;
        }

        this.totalReservas.set(reservas.length);

        console.log(
          'TOTAL RESERVAS DASHBOARD:',
          this.totalReservas()
        );
      },

      error: error => {
        console.error('ERROR DASHBOARD RESERVAS:', error);
      }
    });


    this.api.get<any>('api/Payments').subscribe({
      next: data => {

        let pagos: any[] = [];

        if (Array.isArray(data)) {
          pagos = data;
        } else if (Array.isArray(data?.data)) {
          pagos = data.data;
        } else if (Array.isArray(data?.items)) {
          pagos = data.items;
        }

        const ingresos = pagos
          .filter(pago =>
            pago.state?.toLowerCase() === 'completed'
          )
          .reduce(
            (total, pago) =>
              total + Number(pago.amount || 0),
            0
          );

        this.totalIngresos.set(ingresos);

        console.log(
          'TOTAL INGRESOS DASHBOARD:',
          this.totalIngresos()
        );
      },

      error: error => {
        console.error('ERROR DASHBOARD PAGOS:', error);
      }
    });
  }
}