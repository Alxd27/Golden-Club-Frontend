import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';

interface Cliente {
id: number;

userId: number;

firstName: string;

lastName: string;

documentNumber: string;

phone: string;

email: string;

state: string;

}



interface ClienteNuevo {

userId: number | null;

firstName: string;

lastName: string;

documentNumber: string;

phone: string;

email: string;

state: string;

}



@Component({

selector: 'app-clientes',

imports: [FormsModule],

templateUrl: './clientes.html',

styleUrl: './clientes.css'

})

export class Clientes implements OnInit {



clientes: Cliente[] = [];

clientesFiltrados: Cliente[] = [];



mostrarFormulario = false;



nuevoCliente: ClienteNuevo = {

userId: null,

firstName: '',

lastName: '',

documentNumber: '',

phone: '',

email: '',

state: 'active'

};



constructor(private api: ApiService) {}



ngOnInit(): void {

this.cargarClientes();

}


cargarClientes(): void {
this.api.get<Cliente[]>('api/Customers').subscribe({

next: (data) => {
this.clientes = data;

this.clientesFiltrados = data;

console.log('✅ Clientes cargados:', data);

},



error: (error) => {



console.error('❌ Error al cargar clientes:', error);

}



});

}

buscarCliente(event: Event): void {



const input = event.target as HTMLInputElement;

const texto = input.value.toLowerCase();



this.clientesFiltrados = this.clientes.filter(cliente =>

cliente.firstName.toLowerCase().includes(texto) ||

cliente.lastName.toLowerCase().includes(texto) ||

(cliente.documentNumber ?? '').toLowerCase().includes(texto) ||

(cliente.email ?? '').toLowerCase().includes(texto)

);

}

abrirFormulario(): void {
this.mostrarFormulario = true;
}


cerrarFormulario(): void {

this.mostrarFormulario = false;
this.nuevoCliente = {

userId: null,

firstName: '',

lastName: '',

documentNumber: '',

phone: '',

email: '',

state: 'active'

};
}
guardarCliente(): void {

console.log('🔥 SE EJECUTÓ guardarCliente()');

console.log(

'📤 Datos que se enviarán al backend:',

this.nuevoCliente

);

if (

!this.nuevoCliente.firstName ||

!this.nuevoCliente.lastName ||

!this.nuevoCliente.email

) {



alert('Completa nombre, apellido y correo.');



return;

}


this.api.post<Cliente, ClienteNuevo>(

'api/Customers',

this.nuevoCliente

).subscribe({

next: (clienteCreado) => {



console.log(

'✅ CLIENTE GUARDADO EN BACKEND:',

clienteCreado

);



alert('Cliente guardado correctamente 🎉');

this.cerrarFormulario();


this.cargarClientes();
},

error: (error) => {



console.error(

'❌ ERROR AL GUARDAR CLIENTE:',

error

);



console.error(

'📌 Status:',

error.status

);



console.error(

'📌 Mensaje:',

error.error

);


alert(

'❌ No se pudo guardar el cliente.\n' +

'Revisa la consola del navegador.'

);

}

});

}
get totalClientes(): number {
return this.clientes.length;

}

get clientesActivos(): number {

return this.clientes.filter(cliente =>

cliente.state.toLowerCase() === 'active'

).length;



}

get clientesFidelizados(): number {
return 0;
}
}