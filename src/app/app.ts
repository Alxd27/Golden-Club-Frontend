import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ApiService } from './services/api.service';
import { Sidebar } from './components/sidebar/sidebar';

@Component({
  imports: [RouterOutlet, Sidebar],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App implements OnInit {
  protected readonly title = signal('Golden-Club');

  constructor(private api: ApiService) {}

  ngOnInit(): void {
    this.api.get('api/Users').subscribe({
      next: (data) => {
        console.log('¡Conexión exitosa con Golden-Club!');
        console.log('Usuarios:', data);
      },
      error: (error) => {
        console.error('Error al conectar con el backend:', error);
      }
    });
  }
}