import { Component, OnInit } from '@angular/core';
import { Api } from '../api';

@Component({
  selector: 'app-appointments',
  templateUrl: './appointments.html'
})
export class Appointments implements OnInit {
  appointments: any[] = [];
  constructor(private api: Api) {}
  ngOnInit() {
    this.api.getAppointments().subscribe({
      next: (res) => this.appointments = res,
      error: (err) => alert('Failed to load appointments')
    });
  }
}
