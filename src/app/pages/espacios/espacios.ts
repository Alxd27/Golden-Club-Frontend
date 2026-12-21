
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface Espacio {
  id: number;
  name: string;
  description: string;
  type: string;
  price: number;
  state: string;
}

interface EspacioNuevo {
  name: string;
  description: string;
  type: string;
  price: number;
  state: string;
}

@Component({
  selector: 'app-espacios',
  imports: [FormsModule],
  templateUrl: './espacios.html',
  styleUrl: './espacios.css'
})
export class Espacios implements OnInit {

  espacios: Espacio[] = [];
  espaciosFiltrados: Espacio[] = [];

  mostrarFormulario = false;

  nuevoEspacio: EspacioNuevo = {
    name: '',
    description: '',
    type: '',
    price: 0,
    state: 'active'
  };

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.cargarEspacios();
  }

  cargarEspacios(): void {

    this.api.get<Espacio[]>('api/Spaces').subscribe({

      next: (data) => {

        this.espacios = data;
        this.espaciosFiltrados = data;

        console.log('✅ Espacios cargados:', data);
      },

      error: (error) => {

        console.error('❌ Error al cargar espacios:', error);
      }

    });
  }

  buscarEspacio(event: Event): void {

    const input = event.target as HTMLInputElement;
    const texto = input.value.toLowerCase();

    this.espaciosFiltrados = this.espacios.filter(espacio =>
      espacio.name.toLowerCase().includes(texto) ||
      espacio.type.toLowerCase().includes(texto)
    );
  }

  abrirFormulario(): void {
    this.mostrarFormulario = true;
  }

  cerrarFormulario(): void {

    this.mostrarFormulario = false;

    this.nuevoEspacio = {
      name: '',
      description: '',
      type: '',
      price: 0,
      state: 'active'
    };
  }

  guardarEspacio(): void {

    console.log('🔥 SE EJECUTÓ guardarEspacio()');

    console.log(
      '📤 Datos que se enviarán al backend:',
      this.nuevoEspacio
    );

    if (
      !this.nuevoEspacio.name ||
      !this.nuevoEspacio.type ||
      this.nuevoEspacio.price <= 0
    ) {

      alert('Completa nombre, tipo y precio.');

      return;
    }

    this.api.post<Espacio, EspacioNuevo>(
      'api/Spaces',
      this.nuevoEspacio
    ).subscribe({

      next: (espacioCreado) => {

        console.log(
          '✅ ESPACIO GUARDADO:',
          espacioCreado
        );

        alert('Espacio guardado correctamente 🎉');

        this.cerrarFormulario();

        this.cargarEspacios();
      },

      error: (error) => {

        console.error(
          '❌ ERROR AL GUARDAR ESPACIO:',
          error
        );

        alert(
          '❌ No se pudo guardar el espacio.\n' +
          'Revisa la consola del navegador.'
        );
      }

    });
  }

  get totalEspacios(): number {
    return this.espacios.length;
  }

  get espaciosActivos(): number {
    return this.espacios.filter(
      espacio => espacio.state.toLowerCase() === 'active'
    ).length;
  }

  get espaciosDisponibles(): number {
    return this.espaciosActivos;
  }

}
