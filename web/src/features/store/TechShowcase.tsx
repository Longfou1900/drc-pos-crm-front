import {
  Aperture,
  Camera,
  Headphones,
  Heart,
  Laptop,
  PackageCheck,
  ScanBarcode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  Users,
  Watch,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Product } from '../../shared/mock/products';

interface HeroSceneProps {
  hero: Product;
  km: boolean;
}

/**
 * Interactive Hero Visual:
 * Combines FLY (orbiting devices), SHOOT (camera viewfinder + shutter flash + sparks),
 * JUMP (spring icon badges), and LIVE SPEC display — all bound to central color tokens.
 */
export function HeroScene({ hero, km }: HeroSceneProps) {
  const [flashKey, setFlashKey] = useState(0);
  const [shotCount, setShotCount] = useState(1);

  const fireShutter = () => {
    setFlashKey(k => k + 1);
    setShotCount(c => c + 1);
  };

  return (
    <div className="relative flex min-h-[340px] items-center justify-center sm:min-h-[380px] lg:col-span-5 lg:min-h-[410px]">
      {/* Orbit track ring */}
      <div className="pointer-events-none absolute h-[290px] w-[290px] rounded-full border border-dashed border-on-hero/20 sm:h-[340px] sm:w-[340px] animate-orbit-slow">
        <span className="absolute -top-2.5 left-1/2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full bg-accent text-accent-ink shadow-accent-glow animate-orbit-counter">
          <Zap size={11} />
        </span>
        <span className="absolute -bottom-2.5 left-1/2 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-full bg-brand-glow text-brand-ink shadow-glow animate-orbit-counter">
          <Sparkles size={11} />
        </span>
      </div>

      {/* Ambient auto camera flash halo */}
      <div
        className="pointer-events-none absolute h-52 w-52 rounded-full animate-camera-flash"
        style={{ background: 'radial-gradient(circle, rgb(var(--on-hero) / 0.85) 0%, rgb(var(--accent) / 0.45) 45%, transparent 72%)' }}
      />

      {/* Interactive click-triggered flash burst */}
      {flashKey > 0 && (
        <div
          key={flashKey}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span
            className="h-56 w-56 rounded-full animate-flash-once"
            style={{ background: 'radial-gradient(circle, rgb(var(--on-hero)) 0%, rgb(var(--brand-glow) / 0.7) 40%, transparent 70%)' }}
          />
        </div>
      )}

      {/* Center Camera Viewfinder Spec Card */}
      <div
        onClick={fireShutter}
        role="button"
        tabIndex={0}
        onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && fireShutter()}
        aria-label={km ? 'ចុចថតរូបគំរូ' : 'Tap to trigger camera shutter preview'}
        className="group relative z-10 w-full max-w-[330px] cursor-pointer rounded-2xl border border-on-hero/20 bg-on-hero/10 p-4 backdrop-blur-md transition-transform duration-300 hover:scale-[1.02] active:scale-[0.98] sm:p-5"
      >
        {/* Animated Viewfinder Focus Corner Brackets */}
        <span className="pointer-events-none absolute -left-1.5 -top-1.5 h-5 w-5 rounded-tl-md border-l-2 border-t-2 border-accent animate-focus-lock" />
        <span className="pointer-events-none absolute -right-1.5 -top-1.5 h-5 w-5 rounded-tr-md border-r-2 border-t-2 border-accent animate-focus-lock" />
        <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 h-5 w-5 rounded-bl-md border-b-2 border-l-2 border-accent animate-focus-lock" />
        <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 h-5 w-5 rounded-br-md border-b-2 border-r-2 border-accent animate-focus-lock" />

        {/* Viewfinder top HUD */}
        <div className="mb-3 flex items-center justify-between text-[11px] font-bold tracking-wider text-on-hero-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent animate-pulse-ring" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
            </span>
            REC · 4K AF
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-on-hero/10 px-2 py-0.5 text-[10px] text-on-hero">
            <Aperture size={11} className="animate-shutter-snap" />
            SHOT #{shotCount}
          </span>
        </div>

        {/* Spec card content */}
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-on-hero/15 pb-3">
          <div>
            <div className="text-sm font-extrabold text-on-hero">{km ? hero.nameKm : hero.nameEn}</div>
            <div className="text-[11px] text-on-hero-muted">{hero.brand} · {hero.sku}</div>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-ink shadow-accent-glow transition-transform group-hover:rotate-12 group-active:scale-90">
            <Camera size={18} />
          </span>
        </div>

        <dl className="space-y-2 text-xs">
          {Object.values(hero.specs).map(s => (
            <div key={s.en} className="flex items-center justify-between gap-3">
              <dt className="text-on-hero-muted">{km ? s.km : s.en}</dt>
              <dd className="text-right font-semibold text-on-hero">{s.value}</dd>
            </div>
          ))}
        </dl>

        {/* Running scan bar along card bottom */}
        <div className="relative mt-4 h-1.5 overflow-hidden rounded-full bg-on-hero/15">
          <div
            className="absolute inset-y-0 left-0 w-1/3 rounded-full animate-speed-line"
            style={{ background: 'linear-gradient(90deg, transparent, rgb(var(--accent)), rgb(var(--brand-glow)), transparent)' }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-[10px] font-medium text-on-hero-muted">
          <span>{km ? 'ចុចដើម្បីថត (Flash Demo)' : 'Tap viewfinder to shoot flash'}</span>
          <span className="font-bold text-accent">100% READY</span>
        </div>
      </div>

      {/* Floating Device Pill 1 — FLYING PHONE (Top Left) */}
      <div className="absolute left-0 top-2 z-20 hidden items-center gap-2 rounded-xl border border-on-hero/20 bg-surface/95 px-3 py-2 text-xs font-bold text-ink shadow-card-hover backdrop-blur sm:flex animate-fly-slow">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-brand-ink">
          <Smartphone size={14} />
        </span>
        <div className="leading-tight">
          <div>{km ? 'ទូរស័ព្ទ' : 'Phones'}</div>
          <div className="text-[10px] font-medium text-muted">34+ models</div>
        </div>
      </div>

      {/* Floating Device Pill 2 — FLYING LAPTOP (Top Right) */}
      <div
        className="absolute right-0 top-6 z-20 hidden items-center gap-2 rounded-xl border border-on-hero/20 bg-surface/95 px-3 py-2 text-xs font-bold text-ink shadow-card-hover backdrop-blur sm:flex animate-fly-alt"
        style={{ animationDelay: '0.6s' }}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-accent-ink">
          <Laptop size={14} />
        </span>
        <div className="leading-tight">
          <div>{km ? 'កុំព្យូទ័រ' : 'Laptops'}</div>
          <div className="text-[10px] font-medium text-muted">M4 & RTX</div>
        </div>
      </div>

      {/* Floating Device Pill 3 — JUMPING INVENTORY (Bottom Left) */}
      <div className="absolute bottom-3 left-2 z-20 hidden items-center gap-2 rounded-xl border border-on-hero/20 bg-surface/95 px-3 py-2 text-xs font-bold text-ink shadow-card-hover backdrop-blur sm:flex animate-jump-loop">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ok text-ok-ink">
          <PackageCheck size={14} />
        </span>
        <div className="leading-tight">
          <div>{km ? 'ស្តុកពិត' : 'Live Stock'}</div>
          <div className="text-[10px] font-medium text-ok">In sync</div>
        </div>
      </div>

      {/* Floating Device Pill 4 — ACCESSORIES (Bottom Right) */}
      <div
        className="absolute bottom-6 right-1 z-20 hidden items-center gap-2 rounded-xl border border-on-hero/20 bg-surface/95 px-3 py-2 text-xs font-bold text-ink shadow-card-hover backdrop-blur sm:flex animate-fly-slow"
        style={{ animationDelay: '1.2s' }}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-brand">
          <Headphones size={14} />
        </span>
        <div className="leading-tight">
          <div>{km ? 'គ្រឿងបន្លាស់' : 'Accessories'}</div>
          <div className="text-[10px] font-medium text-muted">Audio & Gear</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Continuous RUNNING marquee highlighting core products & store features.
 */
export function TechMarquee() {
  const { i18n } = useTranslation();
  const km = i18n.language === 'km';

  const items = km
    ? [
        { icon: Smartphone, text: 'ទូរស័ព្ទទំនើបថ្មីៗ' },
        { icon: Laptop, text: 'កុំព្យូទ័រយួរដៃ Pro' },
        { icon: Camera, text: 'កាមេរ៉ា និងរូបភាពច្បាស់' },
        { icon: Headphones, text: 'គ្រឿងបន្លាស់សុទ្ធ' },
        { icon: ScanBarcode, text: 'ស្កេនស្តុករហ័ស' },
        { icon: Truck, text: 'ដឹកជញ្ជូនទាន់ចិត្ត' },
        { icon: Users, text: 'អតិថិជនទុកចិត្ត 10K+' },
        { icon: ShieldCheck, text: 'ធានាគុណភាពពេញ' },
      ]
    : [
        { icon: Smartphone, text: 'Flagship Phones' },
        { icon: Laptop, text: 'Pro Laptops' },
        { icon: Camera, text: 'Camera & Shoot Ready' },
        { icon: Headphones, text: 'Audio & Accessories' },
        { icon: ScanBarcode, text: 'Real-Time Inventory Scan' },
        { icon: Truck, text: 'Express Delivery' },
        { icon: Users, text: '10K+ Happy Customers' },
        { icon: ShieldCheck, text: 'Official Warranty' },
      ];

  return (
    <div className="marquee-wrap relative overflow-hidden rounded-xl border border-line bg-surface py-3 shadow-sm">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-surface to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-surface to-transparent" />
      <div className="animate-marquee items-center gap-8">
        {[...items, ...items].map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className="flex shrink-0 items-center gap-2.5 text-xs font-bold tracking-wide text-ink sm:text-sm">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft text-brand">
                <Icon size={14} />
              </span>
              <span className="whitespace-nowrap">{item.text}</span>
              <span className="ml-4 h-1.5 w-1.5 rounded-full bg-accent" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Interactive 4-pillar creative animation strip covering:
 *  1) Camera & Shoot (focus lock + flash click)
 *  2) Inventory & Barcode Scan (running laser beam + bouncing bars)
 *  3) Customers & Delivery (running courier + jumping heart)
 *  4) Accessories (flying/floating audio, watch & power gear)
 */
export function LivePulseStrip() {
  const { i18n } = useTranslation();
  const km = i18n.language === 'km';
  const [pulseShot, setPulseShot] = useState(0);

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="badge-brand mb-2">
            <Sparkles size={12} />
            {km ? 'ចលនារស់រវើក' : 'Kinetic Experience'}
          </span>
          <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
            {km ? 'បទពិសោធន៍ទិញទំនិញដ៏រស់រវើក' : 'Built for Products, Cameras, Inventory & Customers'}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {/* Card 1: Camera & Shoot */}
        <button
          type="button"
          onClick={() => setPulseShot(n => n + 1)}
          className="card hover-jump group relative overflow-hidden p-5 text-left hover:border-brand/60 hover:shadow-card-hover"
        >
          <div className="relative mb-4 flex h-24 items-center justify-center overflow-hidden rounded-xl bg-hero-from text-on-hero">
            <div className="hero-grid absolute inset-0 opacity-60" />
            <span className="pointer-events-none absolute left-3 top-3 h-4 w-4 border-l-2 border-t-2 border-accent animate-focus-lock" />
            <span className="pointer-events-none absolute right-3 top-3 h-4 w-4 border-r-2 border-t-2 border-accent animate-focus-lock" />
            <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b-2 border-l-2 border-accent animate-focus-lock" />
            <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b-2 border-r-2 border-accent animate-focus-lock" />
            <span
              className="pointer-events-none absolute h-20 w-20 rounded-full animate-camera-flash"
              style={{ background: 'radial-gradient(circle, rgb(var(--on-hero)) 0%, rgb(var(--accent) / 0.5) 55%, transparent 72%)' }}
            />
            {pulseShot > 0 && (
              <span
                key={pulseShot}
                className="pointer-events-none absolute h-24 w-24 rounded-full animate-flash-once"
                style={{ background: 'radial-gradient(circle, rgb(var(--on-hero)) 0%, transparent 70%)' }}
              />
            )}
            <Camera size={34} className="relative z-10 text-on-hero animate-shutter-snap" />
          </div>
          <h3 className="font-extrabold text-ink">{km ? 'កាមេរ៉ា & ថតច្បាស់' : 'Camera & Shoot'}</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {km
              ? 'ចុចលើកាតដើម្បីសាកល្បងពន្លឺ Flash & Focus Lock។'
              : 'Auto-focus brackets & crisp shutter flash. Tap to shoot!'}
          </p>
        </button>

        {/* Card 2: Inventory & Running Barcode Laser */}
        <div className="card hover-jump group relative overflow-hidden p-5 hover:border-brand/60 hover:shadow-card-hover">
          <div className="relative mb-4 flex h-24 flex-col items-center justify-center overflow-hidden rounded-xl bg-brand-soft p-3">
            {/* Barcode stripes */}
            <div className="flex h-12 items-end gap-1">
              {[2, 5, 3, 6, 2, 4, 7, 3, 5, 2, 6, 4, 3, 6, 2, 5].map((w, i) => (
                <span
                  key={i}
                  className="rounded-sm bg-ink/85 transition-all group-hover:bg-brand"
                  style={{ width: `${w + 1}px`, height: `${62 + (i % 3) * 14}%` }}
                />
              ))}
            </div>
            {/* Running Laser Scanner Line */}
            <div
              className="pointer-events-none absolute inset-x-4 top-3 h-0.5 rounded-full animate-scan-beam"
              style={{
                background: 'rgb(var(--accent))',
                boxShadow: '0 0 12px 2px rgb(var(--accent) / 0.85)',
              }}
            />
          </div>
          <h3 className="font-extrabold text-ink">{km ? 'ស្តុក & ស្កេនបាកូដ' : 'Inventory Scan'}</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {km
              ? 'តាមដានស្តុកផលិតផលទាន់ពេលវេលាជាមួយម៉ាស៊ីនស្កេន។'
              : 'Live laser-scan tracking synced across store & POS.'}
          </p>
        </div>

        {/* Card 3: Customers & Running Delivery */}
        <div className="card hover-jump group relative overflow-hidden p-5 hover:border-brand/60 hover:shadow-card-hover">
          <div className="relative mb-4 flex h-24 items-center overflow-hidden rounded-xl bg-accent-soft px-4">
            {/* Road speed lines */}
            <div className="absolute inset-x-0 bottom-5 h-0.5 bg-line" />
            <div className="absolute bottom-7 left-0 h-0.5 w-16 rounded-full bg-brand/60 animate-speed-line" />
            <div
              className="absolute bottom-11 left-0 h-0.5 w-10 rounded-full bg-accent/70 animate-speed-line"
              style={{ animationDelay: '0.8s' }}
            />
            {/* Running Delivery Truck */}
            <div className="relative z-10 flex w-full items-center animate-run-across">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-brand-ink shadow-glow">
                <Truck size={20} />
              </span>
            </div>
            {/* Jumping Happy Customer Badge */}
            <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-surface px-2 py-1 text-[10px] font-bold text-ink shadow-sm animate-jump-loop">
              <Heart size={11} className="fill-accent text-accent" />
              <span>10K+</span>
            </div>
          </div>
          <h3 className="font-extrabold text-ink">{km ? 'អតិថិជន & ដឹកជញ្ជូន' : 'Customers & Speed'}</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {km
              ? 'ការដឹកជញ្ជូនរហ័សទាន់ចិត្ត និងតាមដានផ្ទាល់។'
              : 'Fast courier dispatch keeping every customer smiling.'}
          </p>
        </div>

        {/* Card 4: Flying Accessories Gear */}
        <div className="card hover-jump group relative overflow-hidden p-5 hover:border-brand/60 hover:shadow-card-hover">
          <div className="relative mb-4 flex h-24 items-center justify-around overflow-hidden rounded-xl bg-surface-2 px-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-brand-ink shadow-glow animate-fly-slow">
              <Headphones size={20} />
            </span>
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-ink shadow-accent-glow animate-jump-loop">
              <Watch size={22} />
            </span>
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-brand shadow-card border border-line animate-fly-alt">
              <Zap size={20} />
            </span>
          </div>
          <h3 className="font-extrabold text-ink">{km ? 'គ្រឿងបន្លាស់ & ឧបករណ៍' : 'Smart Accessories'}</h3>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            {km
              ? 'កាស នាឡិកាឆ្លាត ឆ្នាំងសាកលឿន និងគ្រឿងបន្ថែមជាច្រើន។'
              : 'Earbuds, smartwatches, GaN chargers & cables that elevate daily tech.'}
          </p>
        </div>
      </div>
    </section>
  );
}
