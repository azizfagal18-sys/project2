import { useState } from 'react';
import { Heart, Download, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Product } from '@shared/schema';

interface ProductCardProps {
  product: Product & {
    uploader?: {
      username?: string;
      avatar_url?: string;
    };
  };
  onFavorite?: () => void;
  onDownload?: () => void;
  isFavorited?: boolean;
}

export function ProductCard({ product, onFavorite, onDownload, isFavorited }: ProductCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <Card className="group overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 bg-white dark:bg-slate-800 border-gray-200 dark:border-gray-700">
      <div className="relative overflow-hidden">
        <div className="aspect-[4/3] bg-gray-100 dark:bg-slate-700">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.title}
              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${
                imageLoaded ? 'opacity-100' : 'opacity-0'
              }`}
              onLoad={() => setImageLoaded(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
              <div className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                  <span className="text-white font-semibold text-lg">
                    {product.title.charAt(0).toUpperCase()}
                  </span>
                </div>
                <p className="text-sm">No preview</p>
              </div>
            </div>
          )}
        </div>

        {/* Overlay badges */}
        <div className="absolute top-4 left-4">
          <Badge
            variant={product.is_free ? "secondary" : "default"}
            className={
              product.is_free
                ? "bg-green-500 text-white hover:bg-green-600"
                : "bg-blue-500 text-white hover:bg-blue-600"
            }
          >
            {product.is_free ? "Free" : `$${product.price}`}
          </Badge>
        </div>

        {/* Favorite button */}
        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="icon"
            variant="secondary"
            className="w-8 h-8 bg-white/90 hover:bg-white backdrop-blur-sm"
            onClick={(e) => {
              e.stopPropagation();
              onFavorite?.();
            }}
          >
            <Heart
              className={`w-4 h-4 ${
                isFavorited ? "fill-red-500 text-red-500" : "text-gray-600"
              }`}
            />
          </Button>
        </div>
      </div>

      <CardContent className="p-6">
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white text-lg mb-2 line-clamp-2">
              {product.title}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
              {product.description}
            </p>
          </div>

          {/* Category and tags */}
          <div className="flex flex-wrap gap-2">
            {product.category && (
              <Badge variant="outline" className="text-xs">
                {product.category}
              </Badge>
            )}
            {product.tags?.slice(0, 2).map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center space-x-2">
              <Avatar className="w-6 h-6">
                <AvatarImage src={product.uploader?.avatar_url} />
                <AvatarFallback className="text-xs bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                  {product.uploader?.username?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm text-gray-600 dark:text-gray-400 truncate">
                {product.uploader?.username || "Unknown"}
              </span>
            </div>

            <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-1">
                <Download className="w-4 h-4" />
                <span>{product.download_count}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span>4.8</span>
              </div>
            </div>
          </div>

          {/* Download button */}
          <Button
            onClick={onDownload}
            className="w-full mt-4 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
          >
            {product.is_free ? "Download Free" : "Purchase & Download"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
