import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../api';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterModule],
  templateUrl: './login.html'
})
export class Login {
  email = ''; password = '';
  constructor(private api: Api, private router: Router) {}
  onLogin() {
    this.api.login({email: this.email, password: this.password}).subscribe({
      next: (res) => {
        localStorage.setItem('doc_token', res.token);
        localStorage.setItem('doc_user', JSON.stringify(res.user));
        this.router.navigate(['/']);
      },
      error: (err) => alert('Login failed: ' + (err.error?.error || 'Unknown error'))
    });
  }
}
