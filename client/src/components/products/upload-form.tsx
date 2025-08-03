import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Upload, File, X, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/stores/auth-store';
import { uploadFile, getPublicUrl } from '@/lib/supabase';
import { apiRequest } from '@/lib/queryClient';

const uploadSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title too long'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(1000, 'Description too long'),
  category: z.string().min(1, 'Category is required'),
  pricing: z.enum(['free', 'paid']),
  price: z.number().min(0).optional(),
  tags: z.string().optional(),
});

type UploadFormData = z.infer<typeof uploadSchema>;

const categories = [
  { value: 'design', label: 'Design' },
  { value: 'code', label: 'Code' },
  { value: 'photos', label: 'Photos' },
  { value: 'audio', label: 'Audio' },
  { value: 'video', label: 'Video' },
  { value: 'documents', label: 'Documents' },
];

export function UploadForm({ onSuccess }: { onSuccess?: () => void }) {
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [productFiles, setProductFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const { user } = useAuthStore();
  const { toast } = useToast();

  const form = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      title: '',
      description: '',
      category: '',
      pricing: 'free',
      price: 0,
      tags: '',
    },
  });

  const watchPricing = form.watch('pricing');

  const handleImageDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files).filter((file) =>
      file.type.startsWith('image/')
    );
    setImageFiles((prev) => [...prev, ...files].slice(0, 5)); // Max 5 images
  };

  const handleProductFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    setProductFiles((prev) => [...prev, ...files].slice(0, 10)); // Max 10 files
  };

  const removeFile = (index: number, type: 'image' | 'product') => {
    if (type === 'image') {
      setImageFiles((prev) => prev.filter((_, i) => i !== index));
    } else {
      setProductFiles((prev) => prev.filter((_, i) => i !== index));
    }
  };

  const uploadFilesToSupabase = async () => {
    const uploadedImages: string[] = [];
    const uploadedFiles: string[] = [];

    // Upload images
    for (const file of imageFiles) {
      const fileName = `${Date.now()}-${file.name}`;
      const { path } = await uploadFile('product-images', fileName, file);
      const publicUrl = getPublicUrl('product-images', path!);
      uploadedImages.push(publicUrl);
    }

    // Upload product files
    for (const file of productFiles) {
      const fileName = `${Date.now()}-${file.name}`;
      const { path } = await uploadFile('product-files', fileName, file);
      const publicUrl = getPublicUrl('product-files', path!);
      uploadedFiles.push(publicUrl);
    }

    return { uploadedImages, uploadedFiles };
  };

  const onSubmit = async (data: UploadFormData) => {
    if (!user) {
      toast({
        title: 'Authentication required',
        description: 'Please sign in to upload products.',
        variant: 'destructive',
      });
      return;
    }

    if (imageFiles.length === 0) {
      toast({
        title: 'Images required',
        description: 'Please add at least one product image.',
        variant: 'destructive',
      });
      return;
    }

    if (productFiles.length === 0) {
      toast({
        title: 'Files required',
        description: 'Please add at least one product file.',
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);

    try {
      // Upload files to Supabase Storage
      const { uploadedImages, uploadedFiles } = await uploadFilesToSupabase();

      // Prepare product data
      const productData = {
        title: data.title,
        description: data.description,
        category: data.category,
        image_url: uploadedImages[0], // Primary image
        file_url: uploadedFiles[0], // Primary file (could be a ZIP with all files)
        is_free: data.pricing === 'free',
        price: data.pricing === 'paid' ? data.price : 0,
        tags: data.tags ? data.tags.split(',').map((tag) => tag.trim()) : [],
        uploaded_by: user.id,
      };

      // Create product via API
      await apiRequest('POST', '/api/products', productData);

      toast({
        title: 'Product uploaded successfully!',
        description: 'Your product is now available in the marketplace.',
      });

      // Reset form
      form.reset();
      setImageFiles([]);
      setProductFiles([]);
      onSuccess?.();
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        title: 'Upload failed',
        description: error.message || 'Failed to upload product. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
      {/* Product Images */}
      <div className="space-y-4">
        <Label className="text-base font-medium">Product Images</Label>
        <div
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center hover:border-blue-500 transition-colors cursor-pointer"
          onDrop={handleImageDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => document.getElementById('image-upload')?.click()}
        >
          <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-4">
            <Image className="w-8 h-8 text-blue-500" />
          </div>
          <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Drop your images here
          </p>
          <p className="text-sm text-gray-500">PNG, JPG, GIF up to 5MB each (Max 5 images)</p>
          <input
            id="image-upload"
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              setImageFiles((prev) => [...prev, ...files].slice(0, 5));
            }}
          />
        </div>
        
        {/* Image previews */}
        {imageFiles.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {imageFiles.map((file, index) => (
              <div key={index} className="relative group">
                <img
                  src={URL.createObjectURL(file)}
                  alt={`Preview ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="destructive"
                  className="absolute -top-2 -right-2 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => removeFile(index, 'image')}
                >
                  <X className="w-3 h-3" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="title">Product Title</Label>
          <Input
            id="title"
            {...form.register('title')}
            placeholder="Enter product title"
            className={form.formState.errors.title ? 'border-red-500' : ''}
          />
          {form.formState.errors.title && (
            <p className="text-sm text-red-500">{form.formState.errors.title.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select onValueChange={(value) => form.setValue('category', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.value} value={category.value}>
                  {category.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {form.formState.errors.category && (
            <p className="text-sm text-red-500">{form.formState.errors.category.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Product Description</Label>
        <Textarea
          id="description"
          rows={4}
          {...form.register('description')}
          placeholder="Describe your product in detail"
          className={form.formState.errors.description ? 'border-red-500' : ''}
        />
        {form.formState.errors.description && (
          <p className="text-sm text-red-500">{form.formState.errors.description.message}</p>
        )}
      </div>

      {/* Pricing */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Label>Pricing</Label>
          <RadioGroup
            value={watchPricing}
            onValueChange={(value: 'free' | 'paid') => form.setValue('pricing', value)}
            className="flex gap-6"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="free" id="free" />
              <Label htmlFor="free">Free</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="paid" id="paid" />
              <Label htmlFor="paid">Paid</Label>
            </div>
          </RadioGroup>
        </div>

        {watchPricing === 'paid' && (
          <div className="space-y-2">
            <Label htmlFor="price">Price ($)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              min="0"
              {...form.register('price', { valueAsNumber: true })}
              placeholder="0.00"
            />
          </div>
        )}
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input
          id="tags"
          {...form.register('tags')}
          placeholder="web, design, template, modern"
        />
      </div>

      {/* Product Files */}
      <div className="space-y-4">
        <Label className="text-base font-medium">Product Files</Label>
        <div
          className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center hover:border-green-500 transition-colors cursor-pointer"
          onDrop={handleProductFileDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => document.getElementById('file-upload')?.click()}
        >
          <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-4">
            <File className="w-8 h-8 text-green-500" />
          </div>
          <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Drop your files here
          </p>
          <p className="text-sm text-gray-500">
            ZIP, PDF, AI, PSD, etc. up to 100MB per file
          </p>
          <input
            id="file-upload"
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              const files = Array.from(e.target.files || []);
              setProductFiles((prev) => [...prev, ...files].slice(0, 10));
            }}
          />
        </div>

        {/* File list */}
        {productFiles.length > 0 && (
          <div className="space-y-2">
            {productFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <File className="w-5 h-5 text-gray-500" />
                  <span className="text-sm font-medium">{file.name}</span>
                  <span className="text-xs text-gray-500">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => removeFile(index, 'product')}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Submit Buttons */}
      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline">
          Save as Draft
        </Button>
        <Button
          type="submit"
          disabled={uploading}
          className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
        >
          {uploading ? 'Uploading...' : 'Publish Product'}
        </Button>
      </div>
    </form>
  );
}
