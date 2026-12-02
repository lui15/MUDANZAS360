import { Route, Routes } from '@angular/router';

import { RUTAS_LANDING, RUTAS_LEGALES } from './landing/rutas';
import { resolverServicioZona } from './servicio-zona/servicio-zona.resolver';

const rutaCalculadora: Route = {
  path: 'calculadora-mudanza',
  pathMatch: 'full',
  loadComponent: () => import('./calculadora/calculadora-page').then((m) => m.CalculadoraPage),
};

/** Página de llegada de los anuncios de Meta (noindex, fuera del sitemap). */
const rutaPresupuestoMeta: Route = {
  path: 'presupuesto',
  pathMatch: 'full',
  loadComponent: () => import('./meta/presupuesto-meta-page').then((m) => m.PresupuestoMetaPage),
};

const rutaOpiniones: Route = {
  path: 'opiniones',
  pathMatch: 'full',
  loadComponent: () => import('./opiniones/opiniones-page').then((m) => m.OpinionesPage),
};

const rutasLanding: Routes = RUTAS_LANDING.map(
  (path): Route => ({
    path,
    pathMatch: 'full',
    loadComponent: () => import('./landing/landing-page').then((m) => m.LandingPage),
    data: { slug: path },
  }),
);

const rutasLegales: Routes = RUTAS_LEGALES.map(
  ({ path, tipo }): Route => ({
    path,
    pathMatch: 'full',
    loadComponent: () => import('./legal/legal-page').then((m) => m.LegalPage),
    data: { tipo },
  }),
);

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('./inicio/inicio-page').then((m) => m.InicioPage),
  },
  ...rutasLanding,
  rutaCalculadora,
  rutaOpiniones,
  rutaPresupuestoMeta,
  ...rutasLegales,
  {
    path: '404',
    pathMatch: 'full',
    loadComponent: () => import('./not-found/not-found-page').then((m) => m.NotFoundPage),
  },
  // Páginas servicio × zona: /portes/chamberi/. Van al final para no tapar ninguna ruta fija.
  {
    path: ':servicio/:zona',
    loadComponent: () => import('./servicio-zona/servicio-zona-page').then((m) => m.ServicioZonaPage),
    resolve: { datos: resolverServicioZona },
  },
  {
    path: '**',
    loadComponent: () => import('./not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
