import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../api';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterModule],
  templateUrl: './register.html'
})
export class Register {
  name = ''; email = ''; password = '';
  constructor(private api: Api, private router: Router) {}
  onRegister() {
    this.api.register({name: this.name, email: this.email, password: this.password}).subscribe({
      next: (res) => {
        localStorage.setItem('doc_token', res.token);
        localStorage.setItem('doc_user', JSON.stringify(res.user));
        this.router.navigate(['/']);
      },
      error: (err) => alert('Registration failed: ' + (err.error?.error || 'Unknown error'))
    });
  }
}
