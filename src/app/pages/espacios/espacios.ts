import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../services/api.service';

interface TipoEspacio {
  id: number;
  name: string;
}

interface Espacio {
  id: number;
  spaceTypeId: number;
  name: string;
  location: string | null;
  capacity: number | null;
  state: string;
  type: string;
}

interface EspacioNuevo {
  spaceTypeId: number | null;
  name: string;
  location: string;
  capacity: number | null;
  state: string;
}

const TIPOS_BASE: TipoEspacio[] = [
  { id: 1, name: 'Fútbol 5' },
  { id: 2, name: 'Pádel' },
  { id: 3, name: 'Vóley Playa' },
  { id: 4, name: 'Billar' },
  { id: 5, name: 'Parrillero' },
  { id: 6, name: 'Bar' }
];

function espacioVacio(): EspacioNuevo {
  return {
    spaceTypeId: null,
    name: '',
    location: '',
    capacity: null,
    state: 'active'
  };
}

@Component({
  selector: 'app-espacios',
  imports: [FormsModule],
  templateUrl: './espacios.html',
  styleUrl: './espacios.css'
})
export class Espacios implements OnInit {
  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  tipos: TipoEspacio[] = [...TIPOS_BASE];
  espacios: Espacio[] = [];
  espaciosFiltrados: Espacio[] = [];
  mostrarFormulario = false;
  nuevoEspacio = espacioVacio();

  ngOnInit(): void {
    this.cargarEspacios();
  }

  cargarEspacios(): void {
    forkJoin({
      tipos: this.api.get<TipoEspacio[]>('api/SpaceTypes'),
      espacios: this.api.get<Espacio[]>('api/Spaces')
    }).subscribe({
      next: ({ tipos, espacios }) => {
        if (tipos && tipos.length > 0) {
          this.tipos = tipos;
        } else {
          this.tipos = [...TIPOS_BASE];
        }

        this.espacios = espacios.map(espacio => ({
          ...espacio,
          type:
            this.tipos.find(tipo => tipo.id === espacio.spaceTypeId)?.name ??
            'Sin tipo'
        }));

        this.espaciosFiltrados = [...this.espacios];

        this.cdr.detectChanges();
      },
      error: error => {
        console.error('Error al cargar espacios:', error);

        this.tipos = [...TIPOS_BASE];
        this.cdr.detectChanges();
      }
    });
  }

  buscarEspacio(event: Event): void {
    const texto = (event.target as HTMLInputElement).value.toLowerCase();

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
    this.nuevoEspacio = espacioVacio();
  }

  guardarEspacio(): void {
    if (
      !this.nuevoEspacio.name ||
      !this.nuevoEspacio.spaceTypeId
    ) {
      alert('Completa nombre y tipo.');
      return;
    }

    this.api.post('api/Spaces', this.nuevoEspacio).subscribe({
      next: () => {
        alert('Espacio guardado correctamente 🎉');
        this.cerrarFormulario();
        this.cargarEspacios();
      },
      error: error => {
        console.error('Error al guardar espacio:', error);
        alert('No se pudo guardar el espacio.');
      }
    });
  }
}