import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Api } from './api';

@Component({
  selector: 'app-root',
  imports: [RouterModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  constructor(public api: Api) {}

  logout() {
    this.api.logout();
    window.location.reload();
  }
}
