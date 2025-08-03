import { useLocation } from 'wouter';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { UploadForm } from '@/components/products/upload-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Upload() {
  const [, setLocation] = useLocation();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Upload Your Digital Product
            </h1>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Share your creative work with the community and start earning. Upload templates, 
              graphics, code, or any digital asset you've created.
            </p>
          </div>

          <Card className="bg-white dark:bg-slate-800 shadow-xl border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white">
                Product Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <UploadForm onSuccess={() => setLocation('/profile')} />
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
