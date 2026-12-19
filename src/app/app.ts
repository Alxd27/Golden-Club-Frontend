<<<<<<< HEAD
import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ApiService } from './services/api.service';
import { Sidebar } from './components/sidebar/sidebar';

@Component({
  imports: [RouterOutlet, Sidebar],
=======

import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ApiService } from './services/api.service';

@Component({
  imports: [RouterOutlet],
>>>>>>> f801b72f92d2d46d9039a4cf11ed5d0dfff75825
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
<<<<<<< HEAD
}
=======
}
>>>>>>> f801b72f92d2d46d9039a4cf11ed5d0dfff75825
