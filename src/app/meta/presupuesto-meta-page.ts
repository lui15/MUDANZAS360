import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { AnaliticaService } from '../compartido/analitica.service';
import { Icono } from '../compartido/iconos';
import { IconoId } from '../compartido/iconos';
import { NOTA_GOOGLE } from '../datos/contacto';
import { Servicio } from '../datos/catalogo-servicios';
import { PresupuestoService } from '../presupuesto/presupuesto.service';
import { SeoService } from '../seo.service';

interface OpcionMeta {
  servicio: Servicio;
  titulo: string;
  detalle: string;
  icono: IconoId;
}

const OPCIONES: readonly OpcionMeta[] = [
  { servicio: 'Mudanza completa', titulo: 'Piso o casa', detalle: 'Mudanza completa', icono: 'casa' },
  {
    servicio: 'Portes o pocos muebles',
    titulo: 'Pocos muebles',
    detalle: 'Sofá, armario, colchón…',
    icono: 'transporte',
  },
  { servicio: 'Mudanza de oficina', titulo: 'Oficina o local', detalle: 'Empresas y negocios', icono: 'oficina' },
  { servicio: 'Mudanza nacional', titulo: 'Fuera de Madrid', detalle: 'A cualquier provincia', icono: 'ruta' },
];

/**
 * Página de llegada de los anuncios de Meta (Facebook e Instagram): un solo objetivo, pedir
 * presupuesto. Un toque en una opción abre el formulario con el servicio ya elegido. Las UTM del
 * anuncio se guardan solas (PresupuestoService) y llegan con la solicitud.
 * noindex y fuera del sitemap: es para tráfico de pago y no debe competir con las páginas de Google.
 */
@Component({
  selector: 'app-presupuesto-meta-page',
  standalone: true,
  imports: [Icono],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="pm">
      <p class="pm-etiqueta">Mudanzas en Madrid · Presupuesto gratis</p>
      <h1>Tu mudanza con <span>precio cerrado</span>, sin sorpresas</h1>
      <p class="pm-sub">Tres pasos rápidos y te enviamos el presupuesto como prefieras.</p>

      <h2 class="pm-pregunta">¿Qué necesitas mover?</h2>
      <div class="pm-opciones">
        @for (o of opciones; track o.servicio) {
          <button type="button" class="pm-opcion" (click)="empezar(o)">
            <span class="pm-icono"><app-icono [nombre]="o.icono" /></span>
            <span class="pm-texto">
              <strong>{{ o.titulo }}</strong>
              <small>{{ o.detalle }}</small>
            </span>
            <span class="pm-flecha" aria-hidden="true">→</span>
          </button>
        }
      </div>

      <ul class="pm-confianza">
        <li><app-icono nombre="check" /> Gratis y sin compromiso</li>
        <li><app-icono nombre="check" /> Precio cerrado por escrito</li>
        <li><app-icono nombre="check" /> Por WhatsApp, llamada o correo</li>
      </ul>
      <p class="pm-nota"><span aria-hidden="true">★★★★★</span> {{ nota }} en Google</p>
    </section>
  `,
  styles: `
    :host {
      display: block;
      background: linear-gradient(180deg, #eef6ff 0%, #fff 70%);
    }
    .pm {
      max-width: 40rem;
      margin: 0 auto;
      /* Abajo deja sitio a la barra fija del móvil. */
      padding: 32px 20px 120px;
      color: var(--ink);
      text-align: center;
    }
    .pm-etiqueta {
      margin: 0 0 10px;
      color: var(--blue-deep);
      font-size: 14px;
      font-weight: 700;
    }
    h1 {
      margin: 0;
      font-size: clamp(30px, 8vw, 44px);
      line-height: 1.1;
      letter-spacing: -0.02em;
    }
    h1 span {
      color: var(--blue);
    }
    .pm-sub {
      margin: 14px auto 0;
      max-width: 30rem;
      color: #46566c;
      font-size: 17px;
      line-height: 1.5;
    }
    .pm-pregunta {
      margin: 30px 0 14px;
      font-size: 20px;
    }
    .pm-opciones {
      display: grid;
      gap: 12px;
    }
    .pm-opcion {
      display: flex;
      align-items: center;
      gap: 14px;
      width: 100%;
      min-height: 72px;
      padding: 12px 16px;
      border: 2px solid var(--line);
      border-radius: 14px;
      background: #fff;
      box-shadow: 0 10px 24px -18px rgba(7, 26, 53, 0.45);
      color: var(--ink);
      text-align: left;
      cursor: pointer;
      transition:
        border-color 0.2s,
        transform 0.2s;
    }
    .pm-opcion:hover,
    .pm-opcion:focus-visible {
      border-color: var(--blue);
      transform: translateY(-1px);
    }
    .pm-opcion:focus-visible {
      outline: 3px solid var(--blue-light);
      outline-offset: 2px;
    }
    .pm-icono {
      display: grid;
      flex: none;
      place-items: center;
      width: 46px;
      height: 46px;
      border-radius: 12px;
      background: #e6f3ff;
      color: var(--blue-deep);
      font-size: 24px;
    }
    .pm-texto {
      display: flex;
      flex: 1;
      flex-direction: column;
    }
    .pm-texto strong {
      font-size: 17px;
    }
    .pm-texto small {
      color: #5b6b80;
      font-size: 14px;
    }
    .pm-flecha {
      color: var(--blue);
      font-size: 22px;
      font-weight: 700;
    }
    .pm-confianza {
      display: grid;
      gap: 8px;
      margin: 26px 0 0;
      padding: 0;
      list-style: none;
      color: #2e3f55;
      font-size: 15px;
      font-weight: 600;
    }
    .pm-confianza li {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .pm-confianza app-icono {
      color: #1a9d55;
    }
    .pm-nota {
      margin: 14px 0 0;
      color: #46566c;
      font-size: 15px;
    }
    .pm-nota span {
      color: #f5a623;
      letter-spacing: 2px;
    }
    @media (min-width: 640px) {
      .pm {
        padding-top: 56px;
      }
      .pm-opciones {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  `,
})
export class PresupuestoMetaPage {
  private readonly presupuesto = inject(PresupuestoService);
  private readonly analitica = inject(AnaliticaService);

  readonly opciones = OPCIONES;
  readonly nota = NOTA_GOOGLE;

  constructor() {
    inject(SeoService).update({
      title: 'Presupuesto de mudanza gratis en Madrid | Mudanzas360',
      description:
        'Pide tu presupuesto de mudanza en Madrid: tres pasos rápidos y te lo enviamos por WhatsApp, llamada o correo. Precio cerrado por escrito, gratis y sin compromiso.',
      path: '/presupuesto',
      noindex: true,
    });
  }

  empezar(opcion: OpcionMeta): void {
    this.analitica.evento('select_content', { content_type: 'servicio_meta', item_id: opcion.servicio });
    this.presupuesto.abrir(opcion.servicio);
  }
}
