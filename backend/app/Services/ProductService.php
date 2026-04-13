<?php

namespace App\Services;

use App\Models\Product;
use Cloudinary\Cloudinary;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

class ProductService
{
    private Cloudinary $cloudinary;

    public function __construct()
    {
        $this->cloudinary = new Cloudinary([
            'cloud' => [
                'cloud_name' => config('cloudinary.cloud_name'),
                'api_key'    => config('cloudinary.api_key'),
                'api_secret' => config('cloudinary.api_secret'),
            ],
        ]);
    }

    // ── List Products (with filter/search/pagination) ────────
    public function list(array $filters): \Illuminate\Contracts\Pagination\LengthAwarePaginator
    {
        $query = Product::active()->with('reviews');

        if (!empty($filters['search'])) {
            $query->where(function ($q) use ($filters) {
                $q->where('name', 'like', '%' . $filters['search'] . '%')
                  ->orWhere('description', 'like', '%' . $filters['search'] . '%');
            });
        }

        if (!empty($filters['category'])) {
            $query->where('category', $filters['category']);
        }

        if (!empty($filters['min_price'])) {
            $query->where('price', '>=', $filters['min_price']);
        }

        if (!empty($filters['max_price'])) {
            $query->where('price', '<=', $filters['max_price']);
        }

        if (!empty($filters['in_stock'])) {
            $query->inStock();
        }

        if (!empty($filters['featured'])) {
            $query->featured();
        }

        $sort = $filters['sort'] ?? 'created_at';
        $dir  = $filters['dir']  ?? 'desc';

        $allowed = ['price', 'created_at', 'name'];
        if (in_array($sort, $allowed)) {
            $query->orderBy($sort, $dir === 'asc' ? 'asc' : 'desc');
        }

        return $query->paginate($filters['per_page'] ?? 12);
    }

    // ── Create Product ───────────────────────────────────────
    public function create(array $data, array $imageFiles = []): Product
    {
        $slug   = $this->generateUniqueSlug($data['name']);
        $images = $this->uploadImages($imageFiles);

        return Product::create([
            'name'        => $data['name'],
            'slug'        => $slug,
            'description' => $data['description'],
            'price'       => $data['price'],
            'sale_price'  => $data['sale_price'] ?? null,
            'stock'       => $data['stock'],
            'category'    => $data['category'],
            'images'      => array_column($images, 'url'),
            'cloudinary_ids' => array_column($images, 'public_id'),
            'is_featured' => $data['is_featured'] ?? false,
            'is_active'   => $data['is_active']   ?? true,
        ]);
    }

    // ── Update Product ───────────────────────────────────────
    public function update(Product $product, array $data, array $newImageFiles = []): Product
    {
        $updateData = array_filter([
            'name'        => $data['name']        ?? null,
            'description' => $data['description'] ?? null,
            'price'       => $data['price']        ?? null,
            'sale_price'  => $data['sale_price']   ?? null,
            'stock'       => $data['stock']        ?? null,
            'category'    => $data['category']     ?? null,
            'is_featured' => $data['is_featured']  ?? null,
            'is_active'   => $data['is_active']    ?? null,
        ], fn($v) => $v !== null);

        if (!empty($data['name'])) {
            $updateData['slug'] = $this->generateUniqueSlug($data['name'], $product->id);
        }

        if (!empty($newImageFiles)) {
            // Delete old images from Cloudinary
            $this->deleteImages($product->cloudinary_ids ?? []);
            $images = $this->uploadImages($newImageFiles);
            $updateData['images']         = array_column($images, 'url');
            $updateData['cloudinary_ids'] = array_column($images, 'public_id');
        }

        $product->update($updateData);
        return $product->fresh();
    }

    // ── Delete Product ───────────────────────────────────────
    public function delete(Product $product): void
    {
        $this->deleteImages($product->cloudinary_ids ?? []);
        $product->delete();
    }

    // ── Upload Images to Cloudinary ──────────────────────────
    private function uploadImages(array $files): array
    {
        $results = [];

        foreach ($files as $file) {
            if (!$file instanceof UploadedFile) continue;

            $upload = $this->cloudinary->uploadApi()->upload(
                $file->getRealPath(),
                [
                    'folder'         => 'elite-furniture/products',
                    'resource_type'  => 'image',
                    'allowed_formats'=> ['jpg', 'jpeg', 'png', 'webp'],
                    'transformation' => [
                        ['width' => 1200, 'height' => 1200, 'crop' => 'limit', 'quality' => 'auto:good'],
                    ],
                ]
            );

            $results[] = [
                'url'       => $upload['secure_url'],
                'public_id' => $upload['public_id'],
            ];
        }

        return $results;
    }

    // ── Delete Images from Cloudinary ───────────────────────
    private function deleteImages(array $publicIds): void
    {
        foreach ($publicIds as $id) {
            try {
                $this->cloudinary->uploadApi()->destroy($id);
            } catch (\Throwable) {}
        }
    }

    // ── Slug Generator ───────────────────────────────────────
    private function generateUniqueSlug(string $name, ?int $excludeId = null): string
    {
        $slug  = Str::slug($name);
        $count = 1;
        $orig  = $slug;

        while (
            Product::where('slug', $slug)
                   ->when($excludeId, fn($q) => $q->where('id', '!=', $excludeId))
                   ->exists()
        ) {
            $slug = "{$orig}-{$count}";
            $count++;
        }

        return $slug;
    }
}
