import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegisterScreen } from './register-screen';

describe('RegisterScreen', () => {
  let component: RegisterScreen;
  let fixture: ComponentFixture<RegisterScreen>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RegisterScreen],
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterScreen);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows required errors for touched fields', () => {
    component.registerForm.controls.email.markAsTouched();
    component.registerForm.controls.password.markAsTouched();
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
    const email = component.registerForm.controls.email;
    email.setValue('not-an-email');
    email.markAsTouched();
    fixture.detectChanges();

    expect(email.hasError('email')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Please enter a valid email address.');
  });

  it('shows each unmet password requirement', () => {
    const password = component.registerForm.controls.password;
    const passwordInput: HTMLInputElement = fixture.nativeElement.querySelector('#password');
    passwordInput.value = 'abc';
    passwordInput.dispatchEvent(new Event('input'));
    passwordInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    expect(password.hasError('minlength')).toBeTruthy();
    expect(password.hasError('uppercase')).toBeTruthy();
    expect(password.hasError('digit')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Use at least 8 characters.');
    expect(fixture.nativeElement.textContent).toContain('Include an uppercase letter.');
    expect(fixture.nativeElement.textContent).toContain('Include a number.');

    passwordInput.value = 'ABC12345';
    passwordInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(password.hasError('lowercase')).toBeTruthy();
    expect(fixture.nativeElement.textContent).toContain('Include a lowercase letter.');
  });
});
