import { Routes } from '@angular/router';

import { Dashboard } from './pages/dashboard/dashboard';
import { Clientes } from './pages/clientes/clientes';
import { Espacios } from './pages/espacios/espacios';
import { Reservas } from './pages/reservas/reservas';
import { Eventos } from './pages/eventos/eventos';
import { Bar } from './pages/bar/bar';
import { Fidelizacion } from './pages/fidelizacion/fidelizacion';
import { Pagos } from './pages/pagos/pagos';

export const routes: Routes = [
  {
    path: '',
    component: Dashboard
  },
  {
    path: 'clientes',
    component: Clientes
  },
  {
    path: 'espacios',
    component: Espacios
  },
  {
    path: 'reservas',
    component: Reservas
  },
  {
  path: 'eventos',
  component: Eventos
},
{
  path: 'bar',
  component: Bar
},
{
  path: 'fidelizacion',
  component: Fidelizacion
},
{
  path: 'pagos',
  component: Pagos
},
];