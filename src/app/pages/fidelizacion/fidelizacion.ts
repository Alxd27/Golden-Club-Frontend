import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface Cliente {
  id: number;
  firstName: string;
  lastName: string;
}

interface Nivel {
  id: number;
  name: string;
  minimumPoints: number;
  description: string;
  state: string;
}

interface NivelNuevo {
  name: string;
  minimumPoints: number;
  description: string;
  state: string;
}

interface TarjetaApi {
  id: number;
  customerId: number;
  loyaltyLevelId: number;
  cardNumber: string;
  issuedAt: string;
  state: string;
}

interface Movimiento {
  id: number;
  loyaltyCardId: number;
  points: number;
  movementType: string;
  description: string;
  createdAt: string;
}

interface FidelizacionItem {
  id: number;
  customerId: number;
  customerName: string;
  cardNumber: string;
  points: number;
  level: string;
  state: string;
}

interface TarjetaNueva {
  customerId: number | null;
  loyaltyLevelId: number | null;
  cardNumber: string;
  issuedAt: string;
  state: string;
}

@Component({
  selector: 'app-fidelizacion',
  imports: [FormsModule],
  templateUrl: './fidelizacion.html',
  styleUrl: './fidelizacion.css'
})
export class Fidelizacion implements OnInit {

  clientes: Cliente[] = [];
  niveles: Nivel[] = [];
  tarjetas: TarjetaApi[] = [];
  movimientos: Movimiento[] = [];

  fidelizaciones: FidelizacionItem[] = [];
  fidelizacionesFiltradas: FidelizacionItem[] = [];

  mostrarFormulario = false;

  nuevaTarjeta: TarjetaNueva = {
    customerId: null,
    loyaltyLevelId: null,
    cardNumber: '',
    issuedAt: '',
    state: 'active'
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.cargarClientes();
    this.cargarNiveles();
    this.cargarTarjetas();
    this.cargarMovimientos();
  }

  cargarClientes(): void {
    this.api.get<Cliente[]>('api/Customers').subscribe({
      next: data => {
        this.clientes = Array.isArray(data) ? data : [];
        console.log('Clientes cargados:', this.clientes);
        this.armarFidelizaciones();
      },
      error: error => {
        console.error('Error al cargar clientes:', error);
      }
    });
  }

  cargarNiveles(): void {
    this.api.get<Nivel[]>('api/LoyaltyLevels').subscribe({
      next: data => {
        this.niveles = Array.isArray(data) ? data : [];

        console.log('Niveles cargados:', this.niveles);

        if (this.niveles.length === 0) {
          this.crearNivelesBase();
          return;
        }

        this.seleccionarNivelInicial();
        this.armarFidelizaciones();
      },
      error: error => {
        console.error('Error al cargar niveles:', error);
        this.crearNivelesBase();
      }
    });
  }

  crearNivelesBase(): void {
    const nivelesBase: NivelNuevo[] = [
      {
        name: 'Bronce',
        minimumPoints: 0,
        description: 'Nivel inicial de fidelización',
        state: 'active'
      },
      {
        name: 'Plata',
        minimumPoints: 1000,
        description: 'Nivel intermedio de fidelización',
        state: 'active'
      },
      {
        name: 'Oro',
        minimumPoints: 2000,
        description: 'Nivel avanzado de fidelización',
        state: 'active'
      }
    ];

    const creados: Nivel[] = [];

    const crearNivel = (indice: number): void => {
      if (indice >= nivelesBase.length) {
        this.niveles = creados;
        console.log('Niveles creados:', this.niveles);
        this.seleccionarNivelInicial();
        return;
      }

      this.api.post<Nivel, NivelNuevo>(
        'api/LoyaltyLevels',
        nivelesBase[indice]
      ).subscribe({
        next: nivel => {
          creados.push(nivel);
          crearNivel(indice + 1);
        },
        error: error => {
          console.error(
            'Error al crear nivel:',
            nivelesBase[indice],
            error
          );
        }
      });
    };

    crearNivel(0);
  }

  seleccionarNivelInicial(): void {
    if (this.niveles.length === 0) {
      this.nuevaTarjeta.loyaltyLevelId = null;
      return;
    }

    const nivelInicial =
      this.niveles.find(nivel => Number(nivel.minimumPoints) === 0) ??
      [...this.niveles].sort(
        (a, b) => a.minimumPoints - b.minimumPoints
      )[0];

    this.nuevaTarjeta.loyaltyLevelId =
      nivelInicial?.id ?? null;
  }

  cargarTarjetas(): void {
    this.api.get<TarjetaApi[]>('api/LoyaltyCards').subscribe({
      next: data => {
        this.tarjetas = Array.isArray(data) ? data : [];
        console.log('Tarjetas cargadas:', this.tarjetas);
        this.armarFidelizaciones();
      },
      error: error => {
        console.error('Error al cargar tarjetas:', error);
        this.tarjetas = [];
        this.armarFidelizaciones();
      }
    });
  }

  cargarMovimientos(): void {
    this.api.get<Movimiento[]>('api/LoyaltyMovements').subscribe({
      next: data => {
        this.movimientos = Array.isArray(data) ? data : [];
        console.log('Movimientos cargados:', this.movimientos);
        this.armarFidelizaciones();
      },
      error: error => {
        console.error('Error al cargar movimientos:', error);
        this.movimientos = [];
        this.armarFidelizaciones();
      }
    });
  }

  armarFidelizaciones(): void {
    if (this.tarjetas.length === 0) {
      this.fidelizaciones = [];
      this.fidelizacionesFiltradas = [];
      return;
    }

    this.fidelizaciones = this.tarjetas.map(tarjeta => {
      const cliente = this.clientes.find(
        c => c.id === tarjeta.customerId
      );

      const nivel = this.niveles.find(
        n => n.id === tarjeta.loyaltyLevelId
      );

      const puntos = this.movimientos
        .filter(
          movimiento =>
            movimiento.loyaltyCardId === tarjeta.id
        )
        .reduce((total, movimiento) => {
          const tipo =
            movimiento.movementType?.toLowerCase();

          const puntosMovimiento =
            Number(movimiento.points || 0);

          if (
            tipo === 'redeem' ||
            tipo === 'canje' ||
            tipo === 'debit' ||
            tipo === 'decrease'
          ) {
            return total - Math.abs(puntosMovimiento);
          }

          return total + puntosMovimiento;
        }, 0);

      const nivelCalculado =
        this.obtenerNivelPorPuntos(puntos);

      return {
        id: tarjeta.id,
        customerId: tarjeta.customerId,
        customerName: cliente
          ? `${cliente.firstName} ${cliente.lastName}`
          : 'Cliente no encontrado',
        cardNumber: tarjeta.cardNumber,
        points: puntos,
        level:
          nivelCalculado?.name ??
          nivel?.name ??
          'Bronce',
        state: tarjeta.state
      };
    });

    this.fidelizacionesFiltradas =
      [...this.fidelizaciones];
  }

  obtenerNivelPorPuntos(
    puntos: number
  ): Nivel | undefined {
    if (this.niveles.length === 0) {
      return undefined;
    }

    return [...this.niveles]
      .filter(
        nivel =>
          Number(nivel.minimumPoints) <= puntos
      )
      .sort(
        (a, b) =>
          b.minimumPoints - a.minimumPoints
      )[0]
      ??
      [...this.niveles].sort(
        (a, b) =>
          a.minimumPoints - b.minimumPoints
      )[0];
  }

  buscarFidelizacion(event: Event): void {
    const texto =
      (event.target as HTMLInputElement)
        .value
        .toLowerCase()
        .trim();

    if (!texto) {
      this.fidelizacionesFiltradas =
        [...this.fidelizaciones];
      return;
    }

    this.fidelizacionesFiltradas =
      this.fidelizaciones.filter(f =>
        f.customerName
          .toLowerCase()
          .includes(texto) ||
        f.cardNumber
          .toLowerCase()
          .includes(texto) ||
        f.level
          .toLowerCase()
          .includes(texto)
      );
  }

  abrirFormulario(): void {
    this.nuevaTarjeta = {
      customerId: null,
      loyaltyLevelId: this.obtenerNivelInicialId(),
      cardNumber: '',
      issuedAt: this.obtenerFechaActual(),
      state: 'active'
    };

    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {
    this.mostrarFormulario = false;

    this.nuevaTarjeta = {
      customerId: null,
      loyaltyLevelId: this.obtenerNivelInicialId(),
      cardNumber: '',
      issuedAt: this.obtenerFechaActual(),
      state: 'active'
    };
  }

  obtenerFechaActual(): string {
    const fecha = new Date();

    const year = fecha.getFullYear();
    const month = String(
      fecha.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      fecha.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  obtenerNivelInicialId(): number | null {
    if (this.niveles.length === 0) {
      return null;
    }

    const nivel =
      this.niveles.find(
        n => Number(n.minimumPoints) === 0
      ) ??
      [...this.niveles].sort(
        (a, b) =>
          a.minimumPoints - b.minimumPoints
      )[0];

    return nivel?.id ?? null;
  }

  seleccionarCliente(): void {
    if (!this.nuevaTarjeta.customerId) {
      return;
    }

    const tarjetaExistente =
      this.tarjetas.find(
        tarjeta =>
          tarjeta.customerId ===
            this.nuevaTarjeta.customerId &&
          tarjeta.state?.toLowerCase() === 'active'
      );

    if (tarjetaExistente) {
      alert(
        'Este cliente ya tiene una tarjeta de fidelización activa.'
      );

      this.nuevaTarjeta.customerId = null;
    }
  }

  generarNumeroTarjeta(): void {
    if (this.nuevaTarjeta.cardNumber) {
      return;
    }

    this.nuevaTarjeta.cardNumber =
      `GC-${Date.now().toString().slice(-10)}`;
  }

  guardarFidelizacion(): void {

    if (!this.nuevaTarjeta.customerId) {
      alert('Selecciona un cliente.');
      return;
    }

    if (!this.nuevaTarjeta.loyaltyLevelId) {
      alert(
        'No hay un nivel de fidelización disponible.'
      );
      return;
    }

    if (!this.nuevaTarjeta.cardNumber.trim()) {
      this.generarNumeroTarjeta();
    }

    const tarjetaExistente =
      this.tarjetas.find(
        tarjeta =>
          tarjeta.customerId ===
            this.nuevaTarjeta.customerId &&
          tarjeta.state?.toLowerCase() === 'active'
      );

    if (tarjetaExistente) {
      alert(
        'Este cliente ya tiene una tarjeta de fidelización activa.'
      );
      return;
    }

    const datos: TarjetaNueva = {
      customerId:
        Number(this.nuevaTarjeta.customerId),

      loyaltyLevelId:
        Number(this.nuevaTarjeta.loyaltyLevelId),

      cardNumber:
        this.nuevaTarjeta.cardNumber.trim(),

      issuedAt:
        this.nuevaTarjeta.issuedAt ||
        this.obtenerFechaActual(),

      state: 'active'
    };

    console.log('DATOS QUE SE ENVIAN:', datos);

    this.api.post<TarjetaApi, TarjetaNueva>(
      'api/LoyaltyCards',
      datos
    ).subscribe({
      next: respuesta => {
        console.log(
          'TARJETA CREADA:',
          respuesta
        );

        alert(
          'Tarjeta de fidelización registrada 🎉'
        );

        this.cerrarFormulario();
        this.cargarTarjetas();
      },

      error: error => {
        console.error(
          'ERROR AL GUARDAR TARJETA:',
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

        if (error.status === 400) {
          alert(
            'Los datos enviados no son válidos.'
          );
        } else if (error.status === 409) {
          alert(
            'La tarjeta ya está registrada.'
          );
        } else if (error.status === 500) {
          alert(
            'El servidor rechazó la tarjeta. Revisa que el cliente y el nivel existan.'
          );
        } else {
          alert(
            'No se pudo guardar la tarjeta.'
          );
        }
      }
    });
  }

  get totalTarjetas(): number {
    return this.fidelizaciones.length;
  }

  get totalPuntos(): number {
    return this.fidelizaciones.reduce(
      (total, f) =>
        total + Number(f.points || 0),
      0
    );
  }

  get clientesOro(): number {
    return this.fidelizaciones.filter(
      f =>
        f.level
          .toLowerCase()
          .includes('oro') ||
        f.level
          .toLowerCase()
          .includes('gold')
    ).length;
  }

  get clientesPlata(): number {
    return this.fidelizaciones.filter(
      f =>
        f.level
          .toLowerCase()
          .includes('plata') ||
        f.level
          .toLowerCase()
          .includes('silver')
    ).length;
  }

  get clientesBronce(): number {
    return this.fidelizaciones.filter(
      f =>
        f.level
          .toLowerCase()
          .includes('bronce') ||
        f.level
          .toLowerCase()
          .includes('bronze')
    ).length;
  }
}