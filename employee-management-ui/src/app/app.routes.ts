import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { EmployeeListComponent } from './components/employee-list/employee-list.component';
import { EmployeeAddComponent } from './components/employee-add/employee-add.component';
import { EmployeeEditComponent } from './components/employee-edit/employee-edit.component';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'employees', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { 
    path: 'employees', 
    component: EmployeeListComponent, 
    canActivate: [authGuard] 
  },
  { 
    path: 'employees/add', 
    component: EmployeeAddComponent, 
    canActivate: [authGuard, adminGuard] 
  },
  { 
    path: 'employees/edit/:id', 
    component: EmployeeEditComponent, 
    canActivate: [authGuard, adminGuard] 
  },
  { path: '**', redirectTo: 'employees' }
];
