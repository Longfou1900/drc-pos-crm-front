import { ShoppingCart } from 'lucide-react';
import { MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { money } from '../../shared/i18n';
import { Product, productName } from '../../shared/mock/products';
import { flyToCart } from '../../shared/ui/cart-fly';
import { useCart } from './cart-store';

export function ProductCard({ p }: { p: Product }) {
  const { t, i18n } = useTranslation();
  const add = useCart(s => s.add);

  const onAdd = (e: MouseEvent<HTMLButtonElement>) => {
    add(p.id);
    flyToCart(e.currentTarget);
  };

  return (
    <article className="card hover-jump group flex h-full flex-col p-4 hover:border-brand/60 hover:shadow-card-hover">
      <Link
        to={`/product/${p.id}`}
        className="relative mb-3 flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-media-bg"
      >
        <img
          src={p.imageUrl}
          alt={p.nameEn}
          className="h-full w-full object-contain p-2 transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <span
          className={`absolute right-2 top-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold shadow-sm ${
            p.stock > 0 ? 'bg-surface/95 text-ok' : 'bg-surface/95 text-danger'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${p.stock > 0 ? 'bg-ok' : 'bg-danger'}`} />
          {p.stock > 0 ? t('home.inStock') : t('home.outOfStock')}
        </span>
      </Link>
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{p.brand}</p>
      <h3 className="mt-0.5 font-bold leading-snug text-ink">
        <Link to={`/product/${p.id}`} className="transition-colors hover:text-brand">
          {productName(p, i18n.language)}
        </Link>
      </h3>
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
        <span className="text-lg font-extrabold text-accent">{money(p.price, i18n.language)}</span>
        <button
          className="btn-primary px-3.5 py-2 text-xs sm:text-sm"
          disabled={p.stock === 0}
          onClick={onAdd}
        >
          <ShoppingCart size={14} />
          <span>{t('product.addToCart')}</span>
        </button>
      </div>
    </article>
  );
}
