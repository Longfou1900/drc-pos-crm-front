import { ArrowRight, Headphones, Laptop, Palette, Smartphone, Sparkles, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { CATEGORIES, PRODUCTS } from '../../shared/mock/products';
import { useTheme } from '../../shared/theme/theme';
import { Reveal } from '../../shared/ui/Reveal';
import { ProductCard } from './ProductCard';
import { HeroScene, LivePulseStrip, TechMarquee } from './TechShowcase';

const CATEGORY_META = {
  phones: { icon: Smartphone, badgeEn: '34+ Models', badgeKm: '34+ ម៉ូដែល', anim: 'group-hover:animate-jump-loop' },
  laptops: { icon: Laptop, badgeEn: 'Pro Series', badgeKm: 'ស៊េរី Pro', anim: 'group-hover:animate-fly-slow' },
  accessories: { icon: Headphones, badgeEn: 'Gear & Audio', badgeKm: 'កាស & គ្រឿង', anim: 'group-hover:animate-shutter-snap' },
} as const;

export function HomePage() {
  const { t, i18n } = useTranslation();
  const setStudioOpen = useTheme(s => s.setStudioOpen);
  const km = i18n.language === 'km';
  const hero = PRODUCTS[0];

  return (
    <div className="space-y-10 lg:space-y-14">
      {/* Sharp First-Impression Hero Section */}
      <section
        className="relative overflow-hidden rounded-3xl border border-brand/25 p-6 text-on-hero shadow-card-hover sm:p-8 lg:p-12"
        style={{
          background:
            'linear-gradient(125deg, rgb(var(--hero-from)) 0%, rgb(var(--hero-via)) 52%, rgb(var(--hero-to)) 100%)',
        }}
      >
        {/* Subtle technical grid overlay */}
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-70" />

        {/* Animated ambient color glow blobs linked to master brand & accent */}
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full blur-3xl animate-blob-drift"
          style={{ background: 'rgb(var(--brand-glow) / 0.35)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-12 h-80 w-80 rounded-full blur-3xl animate-blob-drift"
          style={{ background: 'rgb(var(--accent) / 0.28)', animationDelay: '3s' }}
        />

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-on-hero/20 bg-on-hero/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-on-hero backdrop-blur animate-fly-swoop">
              <Zap size={13} className="text-accent" />
              <span>{km ? 'បច្ចេកវិទ្យាទំនើប · ពណ៌មុត · ចលនារស់រវើក' : 'Next-Gen Devices · Sharp Tech Store'}</span>
            </div>

            <h1
              className="text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl xl:text-[3.4rem] animate-fly-swoop"
              style={{ animationDelay: '90ms' }}
            >
              {t('home.heroTitle')}
            </h1>

            <p
              className="mt-4 max-w-xl text-sm text-on-hero-muted sm:text-base lg:text-lg animate-fly-swoop"
              style={{ animationDelay: '180ms' }}
            >
              {t('home.heroSub')}
            </p>

            <div
              className="mt-7 flex flex-wrap items-center gap-3 animate-fly-swoop"
              style={{ animationDelay: '260ms' }}
            >
              <Link to="/shop" className="btn-accent px-6 py-3 text-sm sm:text-base">
                <span>{t('nav.shop')}</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/compare"
                className="btn border border-on-hero/25 bg-on-hero/10 px-6 py-3 text-sm text-on-hero backdrop-blur hover:bg-on-hero/20 sm:text-base"
              >
                {t('product.compare')}
              </Link>
              <button
                type="button"
                onClick={() => setStudioOpen(true)}
                className="btn border border-on-hero/20 bg-on-hero/5 px-4 py-3 text-xs font-bold text-on-hero backdrop-blur hover:border-accent hover:bg-on-hero/15 sm:text-sm"
              >
                <Palette size={15} className="text-accent" />
                <span>{km ? 'សាកប្តូរពណ៌' : 'Try Color Studio'}</span>
              </button>
            </div>

            {/* Quick trust highlights */}
            <div
              className="mt-8 grid max-w-lg grid-cols-3 gap-4 border-t border-on-hero/15 pt-5 text-xs sm:text-sm animate-fly-swoop"
              style={{ animationDelay: '340ms' }}
            >
              <div>
                <div className="text-lg font-extrabold text-on-hero sm:text-xl">100+</div>
                <div className="text-on-hero-muted">{km ? 'ផលិតផលស្តុក' : 'Products'}</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-accent sm:text-xl">10K+</div>
                <div className="text-on-hero-muted">{km ? 'អតិថិជន' : 'Customers'}</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-on-hero sm:text-xl">24/7</div>
                <div className="text-on-hero-muted">{km ? 'សេវាគាំទ្រ' : 'Live Support'}</div>
              </div>
            </div>
          </div>

          <HeroScene hero={hero} km={km} />
        </div>
      </section>

      {/* Running Tech Marquee */}
      <TechMarquee />

      {/* Animated Category Cards */}
      <Reveal>
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="badge-accent mb-2">
                <Sparkles size={12} />
                {km ? 'ប្រភេទពេញនិយម' : 'Explore Gear'}
              </span>
              <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">{t('home.categories')}</h2>
            </div>
            <Link to="/shop" className="text-sm font-bold text-brand hover:underline">
              {km ? 'មើលទាំងអស់ →' : 'View all →'}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {CATEGORIES.map((c, idx) => {
              const meta = CATEGORY_META[c.id];
              const Icon = meta.icon;
              return (
                <Reveal key={c.id} delay={idx * 80}>
                  <Link
                    to={`/shop?cat=${c.id}`}
                    className="card hover-jump group relative flex items-center justify-between overflow-hidden p-5 hover:border-brand hover:shadow-card-hover sm:p-6"
                  >
                    <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-brand-soft opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <div className="relative flex items-center gap-4">
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-brand-ink group-hover:shadow-glow ${meta.anim}`}
                      >
                        <Icon size={22} />
                      </span>
                      <div>
                        <div className="text-base font-extrabold text-ink">{km ? c.km : c.en}</div>
                        <div className="text-xs font-medium text-muted">{km ? meta.badgeKm : meta.badgeEn}</div>
                      </div>
                    </div>
                    <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-brand transition-all group-hover:translate-x-1.5 group-hover:bg-accent group-hover:text-accent-ink">
                      <ArrowRight size={16} />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* Interactive Domain Animation Strip (Camera, Inventory, Customers, Accessories) */}
      <Reveal>
        <LivePulseStrip />
      </Reveal>

      {/* Featured Products with staggered entrance + fly-to-cart */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">{t('home.featured')}</h2>
          <Link to="/shop" className="text-sm font-bold text-brand hover:underline">
            {km ? 'ទិញទំនិញទាំងអស់ →' : 'Shop all →'}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {PRODUCTS.slice(0, 4).map((p, idx) => (
            <Reveal key={p.id} delay={idx * 90}>
              <ProductCard p={p} />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
