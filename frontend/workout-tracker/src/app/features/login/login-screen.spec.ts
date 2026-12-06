import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginScreen } from './login-screen';

describe('LoginScreen', () => {
  let component: LoginScreen;
  let fixture: ComponentFixture<LoginScreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginScreen],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginScreen);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows required errors for touched fields', () => {
    component.loginForm.controls.email.markAsTouched();
    component.loginForm.controls.password.markAsTouched();
    fixture.detectChanges();

    const emailInput: HTMLInputElement = fixture.nativeElement.querySelector('#email');
    const passwordInput: HTMLInputElement = fixture.nativeElement.querySelector('#password');
    expect(emailInput.classList.contains('input-invalid')).toBeTruthy();
    expect(passwordInput.classList.contains('input-invalid')).toBeTruthy();
    expect(emailInput.getAttribute('aria-invalid')).toBe('true');
    expect(fixture.nativeElement.textContent).toContain('Please enter your email address.');
    expect(fixture.nativeElement.textContent).toContain('Please enter your password.');
  });

  it('shows a format error for an invalid touched email', () => {
    const email = component.loginForm.controls.email;
    email.setValue('not-an-email');
    email.markAsTouched();
    fixture.detectChanges();

    expect(email.hasError('email')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Please enter a valid email address.');
  });
});
