import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { REDUCIR_MOVIMIENTO } from '../compartido/animaciones';
import { TelefonoLink, WhatsappLink } from '../compartido/enlaces-contacto';
import { TELEFONO_VISIBLE } from '../datos/contacto';
import { OPINIONES } from '../datos/opiniones';
import { MUDANZA_DESDE } from '../datos/precios';
import { jsonLdPortada } from '../landing/json-ld';
import { PAGINA_INICIO } from '../landing/pagina-inicio';
import { PresupuestoService } from '../presupuesto/presupuesto.service';
import { SeoService } from '../seo.service';

interface EstimacionTipo {
  id: string;
  etiqueta: string;
  desde: number;
  detalle: string;
  tiempo: string;
}

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [RouterLink, WhatsappLink, TelefonoLink],
  templateUrl: './inicio-page.html',
  styleUrl: './inicio-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InicioPage {
  readonly pagina = PAGINA_INICIO;
  readonly desde = MUDANZA_DESDE;
  readonly opinionesPortada = [
    ...OPINIONES.filter((o) => o.paginas.includes('/')),
    ...OPINIONES.filter((o) => !o.paginas.includes('/')),
  ];
  readonly telefono = TELEFONO_VISIBLE;

  readonly estimaciones: readonly EstimacionTipo[] = [
    { id: 'porte', etiqueta: 'Porte suelto', desde: 60, detalle: 'Sofá, cama, lavadora o pocos bultos', tiempo: 'Hoy o mañana' },
    { id: 'estudio', etiqueta: 'Estudio / 1 hab', desde: 250, detalle: 'Carga, transporte y descarga en Madrid', tiempo: 'Media jornada' },
    { id: 'piso', etiqueta: 'Piso 2–3 hab', desde: 390, detalle: 'Equipo completo + protección de muebles', tiempo: '1 jornada' },
    { id: 'chalet', etiqueta: 'Chalet / Oficina', desde: 590, detalle: 'Planificación, desmontaje y montaje', tiempo: 'A medida' },
  ];

  readonly tipoActivo = signal<string>('estudio');
  readonly estimacionActual = computed(
    () => this.estimaciones.find((e) => e.id === this.tipoActivo()) ?? this.estimaciones[1],
  );

  readonly pasoActivo = signal<number>(0);
  readonly pasosProceso = [
    {
      num: '01',
      titulo: '¿Qué necesitas mover?',
      texto: 'Un piso, una oficina o un solo mueble. Elige y listo.',
      vistaTitulo: 'Paso 1 · Servicio',
      vistaLinea: 'Mudanza de piso · 2 habitaciones',
      vistaChip: 'Menos de 1 min',
    },
    {
      num: '02',
      titulo: '¿De dónde a dónde?',
      texto: 'Origen, destino, planta y si hay ascensor.',
      vistaTitulo: 'Paso 2 · Recorrido',
      vistaLinea: 'Chamberí → Retiro · Con ascensor',
      vistaChip: 'Precio ajustado',
    },
    {
      num: '03',
      titulo: '¿Cómo te contactamos?',
      texto: 'WhatsApp, llamada o correo. Tú decides.',
      vistaTitulo: 'Paso 3 · Contacto',
      vistaLinea: 'Prefiero respuesta por WhatsApp',
      vistaChip: 'Sin spam',
    },
    {
      num: '✓',
      titulo: 'Precio cerrado por escrito',
      texto: 'Sin compromiso. Decides con calma cuando lo tengas.',
      vistaTitulo: 'Presupuesto cerrado',
      vistaLinea: 'Todo incluido · Válido 15 días',
      vistaChip: 'Por escrito',
    },
  ] as const;

  readonly parallaxX = signal(0);
  readonly parallaxY = signal(0);

  private readonly presupuesto = inject(PresupuestoService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      if (REDUCIR_MOVIMIENTO) {
        document.querySelectorAll('.rv').forEach((el) => el.classList.add('in'));
        return;
      }

      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) {
              e.target.classList.add('in');
              io.unobserve(e.target);
            }
          }
        },
        { threshold: 0.05, rootMargin: '60px 0px' },
      );
      document.querySelectorAll('.rv').forEach((el) => io.observe(el));

      const reloj = setInterval(() => {
        if (!document.hidden) {
          this.pasoActivo.update((i) => (i + 1) % this.pasosProceso.length);
        }
      }, 3600);

      this.destroyRef.onDestroy(() => {
        io.disconnect();
        clearInterval(reloj);
      });
    });

    inject(SeoService).update({
      title: this.pagina.title,
      description: this.pagina.description,
      path: '/',
      jsonLd: jsonLdPortada(this.pagina.faqs),
    });
  }

  abrir(evento?: Event): void {
    evento?.preventDefault();
    this.presupuesto.abrir();
  }

  moverHero(evento: MouseEvent): void {
    if (REDUCIR_MOVIMIENTO) return;
    const rect = (evento.currentTarget as HTMLElement).getBoundingClientRect();
    const nx = (evento.clientX - rect.left) / rect.width - 0.5;
    const ny = (evento.clientY - rect.top) / rect.height - 0.5;
    this.parallaxX.set(Math.round(nx * 16));
    this.parallaxY.set(Math.round(ny * 12));
  }

  resetHero(): void {
    this.parallaxX.set(0);
    this.parallaxY.set(0);
  }

  focoTarjeta(evento: MouseEvent): void {
    const el = evento.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${evento.clientX - r.left}px`);
    el.style.setProperty('--my', `${evento.clientY - r.top}px`);
  }
}
