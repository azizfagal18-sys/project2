import { ProductCard } from './product-card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Product } from '@shared/schema';

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
  onFavorite?: (productId: string) => void;
  onDownload?: (productId: string) => void;
  favoriteIds?: Set<string>;
}

export function ProductGrid({
  products,
  loading,
  onFavorite,
  onDownload,
  favoriteIds = new Set(),
}: ProductGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index} className="space-y-4">
            <Skeleton className="aspect-[4/3] w-full rounded-lg" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-24 h-24 bg-gray-100 dark:bg-slate-800 rounded-full mx-auto mb-4 flex items-center justify-center">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full opacity-20"></div>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          No products found
        </h3>
        <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
          We couldn't find any products matching your criteria. Try adjusting your filters or search terms.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onFavorite={() => onFavorite?.(product.id)}
          onDownload={() => onDownload?.(product.id)}
          isFavorited={favoriteIds.has(product.id)}
        />
      ))}
    </div>
  );
}
