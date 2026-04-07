import { Routes } from '@angular/router';
import { Search } from './search/search';
import { Login } from './login/login';
import { Register } from './register/register';
import { Appointments } from './appointments/appointments';

export const routes: Routes = [
  { path: '', component: Search },
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  { path: 'appointments', component: Appointments },
  { path: '**', redirectTo: '' }
];
