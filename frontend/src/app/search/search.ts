import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Api } from '../api';

@Component({
  selector: 'app-search',
  imports: [FormsModule, RouterModule],
  templateUrl: './search.html',
  styleUrl: './search.css'
})
export class Search implements OnInit {
  searchQuery: string = '';
  doctors: any[] = [];

  constructor(public api: Api) {}

  ngOnInit() {
    this.onSearch();
  }

  onSearch() {
    this.api.searchDoctors(this.searchQuery).subscribe({
      next: (data) => {
        this.doctors = data;
      },
      error: (err) => console.error(err)
    });
  }

  bookAppointment(doctorId: number) {
    // Generate some random dates and times from tomorrow for simple UI logic
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];
    const timeStr = '10:00 AM';

    if(confirm('Do you want to book an appointment with this doctor for tomorrow at 10:00 AM?')) {
      const payload = {
        doctor_id: doctorId,
        date: dateStr,
        time: timeStr
      };
      
      this.api.bookAppointment(payload).subscribe({
        next: (res) => {
          alert('Appointment booked successfully!');
        },
        error: (err) => {
          alert('Error booking appointment.');
        }
      });
    }
  }
}
