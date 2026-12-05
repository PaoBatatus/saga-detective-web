import { Routes } from '@angular/router';

import { adminGuard, authGuard } from './core/guards';
import { AdminCasoPage } from './pages/admin-caso';
import { AdminCasosPage } from './pages/admin-casos';
import { AdminPainelPage } from './pages/admin-painel';
import { AdminShell } from './pages/admin-shell';
import { CadastroPage } from './pages/cadastro';
import { CasosPage } from './pages/casos';
import { HistoricoPage } from './pages/historico';
import { InicioPage } from './pages/inicio';
import { LoginPage } from './pages/login';
import { MesaPage } from './pages/mesa';
import { RankingPage } from './pages/ranking';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: InicioPage },
  { path: 'login', component: LoginPage },
  { path: 'cadastro', component: CadastroPage },
  { path: 'casos', component: CasosPage, canActivate: [authGuard] },
  { path: 'sessao/:id', component: MesaPage, canActivate: [authGuard] },
  { path: 'historico', component: HistoricoPage, canActivate: [authGuard] },
  { path: 'ranking', component: RankingPage, canActivate: [authGuard] },
  {
    path: 'admin',
    component: AdminShell,
    canActivate: [authGuard, adminGuard],
    children: [
      { path: '', component: AdminPainelPage },
      { path: 'casos', component: AdminCasosPage },
      { path: 'casos/:id', component: AdminCasoPage },
    ],
  },
  { path: '**', redirectTo: '' },
];
