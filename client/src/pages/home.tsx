import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Palette, Code, Camera, Music, Video, FileText, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ProductGrid } from '@/components/products/product-grid';
import type { Product } from '@shared/schema';

const categories = [
  { icon: Palette, label: 'Design', value: 'design', color: 'from-blue-500 to-purple-500' },
  { icon: Code, label: 'Code', value: 'code', color: 'from-green-500 to-teal-500' },
  { icon: Camera, label: 'Photos', value: 'photos', color: 'from-yellow-500 to-orange-500' },
  { icon: Music, label: 'Audio', value: 'audio', color: 'from-pink-500 to-rose-500' },
  { icon: Video, label: 'Video', value: 'video', color: 'from-purple-500 to-indigo-500' },
  { icon: FileText, label: 'Documents', value: 'documents', color: 'from-gray-500 to-slate-500' },
];

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'premium'>('all');

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ['/api/products', selectedCategory, priceFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory) params.append('category', selectedCategory);
      if (priceFilter === 'free') params.append('free', 'true');
      if (priceFilter === 'premium') params.append('paid', 'true');
      
      const response = await fetch(`/api/products?${params}`);
      if (!response.ok) throw new Error('Failed to fetch products');
      return response.json();
    },
  });

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 text-white">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Digital Marketplace for
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-pink-400">
                Creative Professionals
              </span>
            </h1>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Discover premium digital assets, templates, and resources from talented creators worldwide. Start selling or buying today.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg"
                className="px-8 py-3 bg-white text-blue-600 font-semibold hover:bg-gray-100 transform hover:scale-105 transition-all"
                onClick={() => document.getElementById('products-section')?.scrollIntoView({ behavior: 'smooth' })}
              >
                Browse Products
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button 
                size="lg"
                variant="outline"
                className="px-8 py-3 border-2 border-white text-white hover:bg-white hover:text-blue-600 transition-all"
              >
                Start Selling
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-white dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900 dark:text-white">
            Popular Categories
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.value}
                  onClick={() => setSelectedCategory(category.value === selectedCategory ? '' : category.value)}
                  className={`text-center group cursor-pointer p-4 rounded-xl transition-all ${
                    selectedCategory === category.value
                      ? 'bg-blue-50 dark:bg-blue-950 ring-2 ring-blue-500'
                      : 'hover:bg-gray-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <div className={`w-16 h-16 bg-gradient-to-r ${category.color} rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {category.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products-section" className="py-16 bg-gray-50 dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {selectedCategory 
                  ? `${categories.find(c => c.value === selectedCategory)?.label} Products`
                  : 'Featured Products'
                }
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Discover high-quality digital products from our community
              </p>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Button
                variant={priceFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPriceFilter('all')}
              >
                All
              </Button>
              <Button
                variant={priceFilter === 'free' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPriceFilter('free')}
                className={priceFilter === 'free' ? 'bg-green-500 hover:bg-green-600' : ''}
              >
                Free
              </Button>
              <Button
                variant={priceFilter === 'premium' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPriceFilter('premium')}
                className={priceFilter === 'premium' ? 'bg-blue-500 hover:bg-blue-600' : ''}
              >
                Premium
              </Button>
            </div>
          </div>

          {selectedCategory && (
            <div className="mb-6">
              <Badge variant="outline" className="flex items-center gap-2 w-fit">
                <span>Category: {categories.find(c => c.value === selectedCategory)?.label}</span>
                <button
                  onClick={() => setSelectedCategory('')}
                  className="ml-2 text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </Badge>
            </div>
          )}

          <ProductGrid
            products={products}
            loading={isLoading}
            onFavorite={(productId) => {
              // TODO: Implement favorite functionality
              console.log('Favorite:', productId);
            }}
            onDownload={(productId) => {
              // TODO: Implement download functionality
              console.log('Download:', productId);
            }}
          />

          {products.length > 0 && (
            <div className="text-center mt-12">
              <Button 
                size="lg"
                className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 transform hover:scale-105 transition-all"
              >
                Load More Products
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
