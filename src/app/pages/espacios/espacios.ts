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

const TIPOS_BASE = ['Fútbol 5', 'Pádel', 'Vóley Playa', 'Billar', 'Parrillero', 'Bar'];

function espacioVacio(): EspacioNuevo {
  return { spaceTypeId: null, name: '', location: '', capacity: null, state: 'active' };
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

  tipos: TipoEspacio[] = [];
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
        if (tipos.length === 0) {
          this.crearTiposBase();
          return;
        }
        this.tipos = tipos;
        this.espacios = espacios.map(e => ({
          ...e,
          type: tipos.find(t => t.id === e.spaceTypeId)?.name ?? 'Sin tipo'
        }));
        this.espaciosFiltrados = this.espacios;
        this.cdr.markForCheck();
      },
      error: (error) => console.error('❌ Error al cargar espacios:', error)
    });
  }

  private crearTiposBase(): void {
    forkJoin(
      TIPOS_BASE.map(name =>
        this.api.post('api/SpaceTypes', { name, description: null, state: 'active' })
      )
    ).subscribe({
      next: () => this.cargarEspacios(),
      error: (error) => console.error('❌ Error al crear tipos:', error)
    });
  }

  buscarEspacio(event: Event): void {
    const texto = (event.target as HTMLInputElement).value.toLowerCase();
    this.espaciosFiltrados = this.espacios.filter(e =>
      e.name.toLowerCase().includes(texto) || e.type.toLowerCase().includes(texto)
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
    if (!this.nuevoEspacio.name || !this.nuevoEspacio.spaceTypeId) {
      alert('Completa nombre y tipo.');
      return;
    }
    this.api.post('api/Spaces', this.nuevoEspacio).subscribe({
      next: () => {
        alert('Espacio guardado correctamente 🎉');
        this.cerrarFormulario();
        this.cargarEspacios();
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('❌ Error al guardar espacio:', error.status, error.error);
        alert('No se pudo guardar el espacio. Revisa la consola.');
      }
    });
  }

  get totalEspacios(): number {
    return this.espacios.length;
  }

  get espaciosActivos(): number {
    return this.espacios.filter(e => e.state.toLowerCase() === 'active').length;
  }

  get espaciosDisponibles(): number {
    return this.espaciosActivos;
  }
}