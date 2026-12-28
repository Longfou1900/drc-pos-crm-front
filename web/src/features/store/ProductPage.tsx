import { ShoppingCart } from 'lucide-react';
import { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useParams } from 'react-router-dom';
import { money } from '../../shared/i18n';
import { PLACEHOLDER_IMAGE, PRODUCTS, productImage, productName } from '../../shared/mock/products';
import { flyToCart } from '../../shared/ui/cart-fly';
import { EmptyState } from '../../shared/ui/controls';
import { useCart } from './cart-store';

export function ProductPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const { add, toggleCompare, compare } = useCart();
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return <EmptyState text="Product not found." />;
  const km = i18n.language === 'km';
  const name = productName(p, i18n.language);

  return (
    <div className="grid items-start gap-6 md:grid-cols-2 lg:gap-12">
      <div className="card group relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-media-bg p-6 sm:aspect-square">
        <span className="pointer-events-none absolute left-3 top-3 h-5 w-5 border-l-2 border-t-2 border-brand/0 transition-all duration-300 group-hover:border-brand" />
        <span className="pointer-events-none absolute right-3 top-3 h-5 w-5 border-r-2 border-t-2 border-brand/0 transition-all duration-300 group-hover:border-brand" />
        <span className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-brand/0 transition-all duration-300 group-hover:border-brand" />
        <span className="pointer-events-none absolute bottom-3 right-3 h-5 w-5 border-b-2 border-r-2 border-brand/0 transition-all duration-300 group-hover:border-brand" />
        <img
          src={productImage(p)}
          alt={name}
          onError={e => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = PLACEHOLDER_IMAGE;
          }}
          className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>

      <div>
        <p className="text-sm font-medium text-muted">{p.brand} · {p.sku}</p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">{productName(p, i18n.language)}</h1>
        <p className="mt-3 text-3xl font-extrabold text-accent">{money(p.price, i18n.language)}</p>
        <p className={`mt-1 text-sm font-semibold ${p.stock > 0 ? 'text-ok' : 'text-danger'}`}>
          {p.stock > 0 ? t('home.inStock') : t('home.outOfStock')}
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <button
            className="btn-primary w-full sm:w-auto"
            disabled={p.stock === 0}
            onClick={(e: MouseEvent<HTMLButtonElement>) => {
              add(p.id);
              flyToCart(e.currentTarget);
            }}
          >
            <ShoppingCart size={16} />
            <span>{t('product.addToCart')}</span>
          </button>
          <button
            className="btn-ghost w-full sm:w-auto"
            aria-pressed={compare.includes(p.id)}
            onClick={() => toggleCompare(p.id)}
          >
            {t('product.compare')}{compare.includes(p.id) ? ' ✓' : ''}
          </button>
          <Link to="/cart" className="btn-ghost w-full sm:w-auto">{t('nav.cart')}</Link>
        </div>

        <h2 className="mb-3 mt-8 text-lg font-bold">{t('product.specs')}</h2>
        <dl className="card divide-y divide-line text-sm">
          {Object.values(p.specs).map(s => (
            <div key={s.en} className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <dt className="text-muted">{km ? s.km : s.en}</dt>
              <dd className="font-medium">{s.value}</dd>
            </div>
          ))}
          <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
            <dt className="text-muted">{t('product.warranty')}</dt>
            <dd className="font-medium">{t('product.months', { n: p.warrantyMonths })}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
