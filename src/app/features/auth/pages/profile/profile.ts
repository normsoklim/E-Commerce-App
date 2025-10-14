import { DatePipe, NgClass, NgIf, TitleCasePipe } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/services/auth-service';
import { User } from '../../../../core/auth/models/user';
import { ChangePassword } from '../change-password/change-password';

@Component({
  selector: 'app-profile',
  imports: [NgClass, ReactiveFormsModule, RouterLink, ChangePassword, NgIf, DatePipe, TitleCasePipe],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile {
  profileForm!: FormGroup;
  submitted = false;
  loading = false;
  success = false;
  error = '';
  currentUser: User | null = null;
  avatarFile: File | null = null; // Store selected file


  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // Get current user
    this.currentUser = this.authService.currentUserValue;

    if (!this.currentUser) {
      this.router.navigate(['/auth']);
      return;
    }

    // Initialize form with user data
    this.profileForm = this.formBuilder.group({
      fullName: [this.currentUser.name || '', Validators.required],
      email: [this.currentUser.email || '', [Validators.required, Validators.email]],
      phone: [
        this.currentUser.phone || '',
        [
          Validators.required,
          Validators.pattern('^[0-9\\+\\-\\s\\(\\)]*$') // ✅ allow digits, +, -, spaces, ()
        ]
      ],
      address: [this.currentUser.address || '', Validators.required]
    });

  }

  // Called when user selects a new avatar
  onAvatarChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.avatarFile = input.files[0];

      // Optional: show preview
      const reader = new FileReader();
      reader.onload = (e: any) => {
        if (this.currentUser) {
          this.currentUser.avatar = e.target.result; // show preview
        }
      };
      reader.readAsDataURL(this.avatarFile);
    }
  }


  get f() { return this.profileForm.controls; }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';
    this.success = false;

    if (this.profileForm.invalid) return;

    this.loading = true;

    const profileData: Partial<User> = {
      name: this.f['fullName'].value,
      email: this.f['email'].value,
      phone: this.f['phone'].value ? this.f['phone'].value.trim() : '', // keep as string
      address: this.f['address'].value
    };


    this.authService.updateProfile(profileData, this.avatarFile)
      .subscribe({
        next: (updatedUser) => {
          this.loading = false;
          this.success = true;
          this.currentUser = updatedUser;

          this.avatarFile = null; // reset after upload
          setTimeout(() => (this.success = false), 3000);
        },
        error: (err) => {
          this.loading = false;
          this.error = err.message || 'Failed to update profile.';
        }
      });

  }

}
