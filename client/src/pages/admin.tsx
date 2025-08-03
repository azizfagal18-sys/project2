import { useQuery, useMutation } from '@tanstack/react-query';
import { Users, Package, DollarSign, Clock, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { apiRequest, queryClient } from '@/lib/queryClient';
import type { User, Product } from '@shared/schema';

interface DashboardStats {
  totalUsers: number;
  totalProducts: number;
  totalRevenue: number;
  pendingReviews: number;
}

export default function Admin() {
  const { toast } = useToast();

  const { data: stats } = useQuery<DashboardStats>({
    queryKey: ['/api/admin/stats'],
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['/api/admin/users'],
  });

  const { data: pendingProducts = [] } = useQuery<Product[]>({
    queryKey: ['/api/admin/products/pending'],
  });

  const approveProductMutation = useMutation({
    mutationFn: (productId: string) => 
      apiRequest('POST', `/api/admin/products/${productId}/approve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/products/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: 'Product approved',
        description: 'The product has been approved and is now live.',
      });
    },
    onError: () => {
      toast({
        title: 'Approval failed',
        description: 'Failed to approve the product. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const rejectProductMutation = useMutation({
    mutationFn: (productId: string) => 
      apiRequest('POST', `/api/admin/products/${productId}/reject`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/products/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/stats'] });
      toast({
        title: 'Product rejected',
        description: 'The product has been rejected and removed.',
      });
    },
    onError: () => {
      toast({
        title: 'Rejection failed',
        description: 'Failed to reject the product. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getTimeAgo = (date: string) => {
    const now = new Date();
    const past = new Date(date);
    const diffInHours = Math.floor((now.getTime() - past.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 30) return `${diffInDays} days ago`;
    const diffInMonths = Math.floor(diffInDays / 30);
    return `${diffInMonths} months ago`;
  };

  return (
    <ProtectedRoute adminOnly>
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Admin Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage users, products, and platform analytics
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card className="bg-white dark:bg-slate-800 border-l-4 border-l-blue-500">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stats?.totalUsers?.toLocaleString() || 0}
                    </div>
                    <div className="text-sm text-gray-500">Total Users</div>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-500" />
                  </div>
                </div>
                <div className="mt-4 text-sm text-green-500 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +12% this month
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-slate-800 border-l-4 border-l-green-500">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stats?.totalProducts?.toLocaleString() || 0}
                    </div>
                    <div className="text-sm text-gray-500">Total Products</div>
                  </div>
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-lg flex items-center justify-center">
                    <Package className="w-6 h-6 text-green-500" />
                  </div>
                </div>
                <div className="mt-4 text-sm text-green-500 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +8% this month
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-slate-800 border-l-4 border-l-purple-500">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {formatCurrency(stats?.totalRevenue || 0)}
                    </div>
                    <div className="text-sm text-gray-500">Revenue</div>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-purple-500" />
                  </div>
                </div>
                <div className="mt-4 text-sm text-green-500 flex items-center">
                  <TrendingUp className="w-4 h-4 mr-1" />
                  +15% this month
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white dark:bg-slate-800 border-l-4 border-l-yellow-500">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stats?.pendingReviews || 0}
                    </div>
                    <div className="text-sm text-gray-500">Pending Reviews</div>
                  </div>
                  <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900 rounded-lg flex items-center justify-center">
                    <Clock className="w-6 h-6 text-yellow-500" />
                  </div>
                </div>
                <div className="mt-4 text-sm text-red-500">
                  Needs attention
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabbed Content */}
          <Card className="bg-white dark:bg-slate-800">
            <Tabs defaultValue="users" className="w-full">
              <CardHeader>
                <TabsList className="w-full md:w-auto">
                  <TabsTrigger value="users">Users</TabsTrigger>
                  <TabsTrigger value="products">Pending Products</TabsTrigger>
                  <TabsTrigger value="analytics">Analytics</TabsTrigger>
                </TabsList>
              </CardHeader>

              <CardContent>
                <TabsContent value="users" className="space-y-4">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Recent Users
                    </h3>
                    <Badge variant="outline">
                      {users.length} total users
                    </Badge>
                  </div>

                  {users.length === 0 ? (
                    <div className="text-center py-12">
                      <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        No users found
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        Users will appear here as they register.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {users.slice(0, 10).map((user) => (
                        <div key={user.id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <Avatar>
                              <AvatarImage src={user.avatar_url} />
                              <AvatarFallback className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                                {(user.username || user.email)?.slice(0, 2).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium text-gray-900 dark:text-white">
                                {user.username || 'No username'}
                              </div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {user.is_admin && (
                              <Badge className="bg-purple-500">Admin</Badge>
                            )}
                            <div className="text-sm text-gray-500">
                              {getTimeAgo(user.created_at?.toISOString() || new Date().toISOString())}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="products" className="space-y-4">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Pending Product Reviews
                    </h3>
                    <Badge variant="outline" className="bg-yellow-50 text-yellow-600">
                      {pendingProducts.length} pending
                    </Badge>
                  </div>

                  {pendingProducts.length === 0 ? (
                    <div className="text-center py-12">
                      <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                        All caught up!
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400">
                        No products are pending review at the moment.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingProducts.map((product) => (
                        <div key={product.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex space-x-4">
                              <div className="w-20 h-20 bg-gray-100 dark:bg-slate-700 rounded-lg overflow-hidden">
                                {product.image_url ? (
                                  <img
                                    src={product.image_url}
                                    alt={product.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <Package className="w-8 h-8" />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1">
                                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                                  {product.title}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                                  {product.description}
                                </p>
                                <div className="flex items-center space-x-4 text-sm text-gray-500">
                                  <span>Category: {product.category}</span>
                                  <span>
                                    Price: {product.is_free ? 'Free' : `$${product.price}`}
                                  </span>
                                  <span>
                                    Uploaded: {getTimeAgo(product.created_at?.toISOString() || new Date().toISOString())}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                className="bg-green-500 hover:bg-green-600"
                                onClick={() => approveProductMutation.mutate(product.id)}
                                disabled={approveProductMutation.isPending}
                              >
                                <CheckCircle className="w-4 h-4 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => rejectProductMutation.mutate(product.id)}
                                disabled={rejectProductMutation.isPending}
                              >
                                <XCircle className="w-4 h-4 mr-1" />
                                Reject
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="analytics" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">User Growth</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 flex items-center justify-center text-gray-500">
                          <div className="text-center">
                            <TrendingUp className="w-12 h-12 mx-auto mb-4" />
                            <p>Analytics charts will be available soon</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Revenue Analytics</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 flex items-center justify-center text-gray-500">
                          <div className="text-center">
                            <DollarSign className="w-12 h-12 mx-auto mb-4" />
                            <p>Revenue charts will be available soon</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Product Categories</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 flex items-center justify-center text-gray-500">
                          <div className="text-center">
                            <Package className="w-12 h-12 mx-auto mb-4" />
                            <p>Category distribution charts will be available soon</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Download Analytics</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="h-64 flex items-center justify-center text-gray-500">
                          <div className="text-center">
                            <TrendingUp className="w-12 h-12 mx-auto mb-4" />
                            <p>Download analytics will be available soon</p>
                          </div>
                        </div>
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
