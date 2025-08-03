import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin, Globe, Package, Download, DollarSign, Star, Edit } from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { useAuthStore } from '@/stores/auth-store';
import type { Product, Purchase, Favorite } from '@shared/schema';

export default function Profile() {
  const { user } = useAuthStore();

  const { data: userProducts = [] } = useQuery<Product[]>({
    queryKey: ['/api/products/user', user?.id],
    enabled: !!user?.id,
  });

  const { data: purchases = [] } = useQuery<Purchase[]>({
    queryKey: ['/api/purchases/user', user?.id],
    enabled: !!user?.id,
  });

  const { data: favorites = [] } = useQuery<Favorite[]>({
    queryKey: ['/api/favorites/user', user?.id],
    enabled: !!user?.id,
  });

  if (!user) return null;

  const stats = {
    products: userProducts.length,
    downloads: userProducts.reduce((sum, product) => sum + (product.download_count || 0), 0),
    earnings: userProducts.reduce((sum, product) => {
      return sum + (product.is_free ? 0 : parseFloat(product.price || '0'));
    }, 0),
    rating: 4.8, // TODO: Calculate from actual ratings
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Profile Header */}
          <Card className="mb-8 bg-white dark:bg-slate-800 border-gray-200 dark:border-gray-700">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
                <Avatar className="w-24 h-24">
                  <AvatarImage src={user.avatar_url} alt={user.username} />
                  <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-2xl font-bold">
                    {user.username?.slice(0, 2).toUpperCase() || user.email.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                
                <div className="flex-1 text-center md:text-left">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    {user.username || 'User'}
                  </h1>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Digital Creator & Designer
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-gray-500">
                    <span className="flex items-center">
                      <Calendar className="w-4 h-4 mr-1" />
                      Joined March 2024
                    </span>
                    <span className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      Location
                    </span>
                    <span className="flex items-center">
                      <Globe className="w-4 h-4 mr-1" />
                      {user.email}
                    </span>
                  </div>
                </div>
                
                <Button className="flex items-center gap-2">
                  <Edit className="w-4 h-4" />
                  Edit Profile
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-white dark:bg-slate-800 border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <Package className="w-6 h-6 text-blue-500" />
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {stats.products}
                </div>
                <div className="text-sm text-gray-500">Products</div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-slate-800 border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <Download className="w-6 h-6 text-green-500" />
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {stats.downloads.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">Downloads</div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-slate-800 border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-purple-500" />
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  ${stats.earnings.toFixed(0)}
                </div>
                <div className="text-sm text-gray-500">Earnings</div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-slate-800 border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <Star className="w-6 h-6 text-yellow-500" />
                </div>
                <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                  {stats.rating}
                </div>
                <div className="text-sm text-gray-500">Rating</div>
              </CardContent>
            </Card>
          </div>

          {/* Tabbed Content */}
          <Card className="bg-white dark:bg-slate-800 border-gray-200 dark:border-gray-700">
            <Tabs defaultValue="products" className="w-full">
              <CardHeader>
                <TabsList className="w-full md:w-auto">
                  <TabsTrigger value="products" className="flex-1 md:flex-none">
                    My Products
                  </TabsTrigger>
                  <TabsTrigger value="purchases" className="flex-1 md:flex-none">
                    Purchases
                  </TabsTrigger>
                  <TabsTrigger value="favorites" className="flex-1 md:flex-none">
                    Favorites
                  </TabsTrigger>
                  <TabsTrigger value="analytics" className="flex-1 md:flex-none">
                    Analytics
                  </TabsTrigger>
                </TabsList>
              </CardHeader>

              <CardContent>
                <TabsContent value="products" className="space-y-4">
                  {userProducts.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        No products yet
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 mb-4">
                        Start sharing your creative work with the community.
                      </p>
                      <Button className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600">
                        Upload Your First Product
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {userProducts.map((product) => (
                        <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                          <div className="aspect-[4/3] bg-gray-100 dark:bg-slate-700">
                            {product.image_url ? (
                              <img
                                src={product.image_url}
                                alt={product.title}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400">
                                No preview
                              </div>
                            )}
                          </div>
                          <CardContent className="p-4">
                            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                              {product.title}
                            </h3>
                            <div className="flex justify-between items-center text-sm text-gray-500">
                              <span>{product.download_count} downloads</span>
                              <Badge variant={product.is_free ? "secondary" : "default"}>
                                {product.is_free ? "Free" : `$${product.price}`}
                              </Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="purchases" className="space-y-4">
                  {purchases.length === 0 ? (
                    <div className="text-center py-12">
                      <Download className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        No purchases yet
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        Browse our marketplace to find amazing digital products.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {purchases.map((purchase) => (
                        <Card key={purchase.id}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-center">
                              <div>
                                <h4 className="font-medium">Purchase #{purchase.id.slice(0, 8)}</h4>
                                <p className="text-sm text-gray-500">
                                  {new Date(purchase.created_at!).toLocaleDateString()}
                                </p>
                              </div>
                              <Badge>${purchase.amount_paid}</Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="favorites" className="space-y-4">
                  {favorites.length === 0 ? (
                    <div className="text-center py-12">
                      <Star className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        No favorites yet
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        Heart products you love to save them for later.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* TODO: Implement favorites display */}
                      <p className="text-gray-600 dark:text-gray-400">
                        Favorites will be displayed here.
                      </p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="analytics" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Download Analytics</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 dark:text-gray-400">
                          Analytics charts will be implemented here.
                        </p>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Revenue Analytics</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-gray-600 dark:text-gray-400">
                          Revenue charts will be implemented here.
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
