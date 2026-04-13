<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Admin User ─────────────────────────────────────
        User::firstOrCreate(
            ['email' => 'admin@elitefurniture.com'],
            [
                'name'           => 'Admin',
                'password'       => Hash::make('Admin@1234'),
                'email_verified' => true,
                'email_verified_at' => now(),
                'role'           => 'admin',
            ]
        );

        // ── Sample Products ────────────────────────────────
        $products = [
            [
                'name'        => 'Nordic Oak Sofa',
                'description' => 'A minimalist Nordic-style sofa crafted from solid oak and premium upholstery. Perfect for modern living rooms.',
                'price'       => 8500.00,
                'sale_price'  => 7200.00,
                'stock'       => 15,
                'category'    => 'Living Room',
                'is_featured' => true,
                'images'      => ['https://res.cloudinary.com/demo/image/upload/sofa1.jpg'],
            ],
            [
                'name'        => 'Walnut Dining Table',
                'description' => 'Solid walnut dining table, seats 6 comfortably. The warm grain adds elegance to any dining space.',
                'price'       => 6200.00,
                'sale_price'  => null,
                'stock'       => 8,
                'category'    => 'Dining Room',
                'is_featured' => true,
                'images'      => ['https://res.cloudinary.com/demo/image/upload/table1.jpg'],
            ],
            [
                'name'        => 'Linen King Bed Frame',
                'description' => 'Upholstered king-size bed frame in natural linen. Clean lines, solid wood legs, and exceptional comfort.',
                'price'       => 4800.00,
                'sale_price'  => 4200.00,
                'stock'       => 12,
                'category'    => 'Bedroom',
                'is_featured' => true,
                'images'      => ['https://res.cloudinary.com/demo/image/upload/bed1.jpg'],
            ],
            [
                'name'        => 'Marble Coffee Table',
                'description' => 'Italian marble top with black powder-coated steel base. A statement piece for any living room.',
                'price'       => 3200.00,
                'sale_price'  => null,
                'stock'       => 20,
                'category'    => 'Living Room',
                'is_featured' => false,
                'images'      => ['https://res.cloudinary.com/demo/image/upload/coffee1.jpg'],
            ],
            [
                'name'        => 'Leather Armchair',
                'description' => 'Full-grain leather armchair with hand-stitched detailing. Built to last a lifetime.',
                'price'       => 5500.00,
                'sale_price'  => 4800.00,
                'stock'       => 6,
                'category'    => 'Living Room',
                'is_featured' => true,
                'images'      => ['https://res.cloudinary.com/demo/image/upload/chair1.jpg'],
            ],
            [
                'name'        => 'Solid Oak Bookshelf',
                'description' => '5-tier bookshelf in solid oak with a natural finish. Ample storage with timeless design.',
                'price'       => 2800.00,
                'sale_price'  => null,
                'stock'       => 25,
                'category'    => 'Office',
                'is_featured' => false,
                'images'      => ['https://res.cloudinary.com/demo/image/upload/shelf1.jpg'],
            ],
            [
                'name'        => 'Velvet Accent Chair',
                'description' => 'Deep emerald velvet accent chair with gold legs. Adds a pop of luxury to any corner.',
                'price'       => 2200.00,
                'sale_price'  => 1900.00,
                'stock'       => 18,
                'category'    => 'Living Room',
                'is_featured' => false,
                'images'      => ['https://res.cloudinary.com/demo/image/upload/velvet1.jpg'],
            ],
            [
                'name'        => 'Teak Outdoor Set',
                'description' => 'Weather-resistant teak outdoor dining set for 4. Treated for UV and moisture resistance.',
                'price'       => 9800.00,
                'sale_price'  => null,
                'stock'       => 4,
                'category'    => 'Outdoor',
                'is_featured' => true,
                'images'      => ['https://res.cloudinary.com/demo/image/upload/outdoor1.jpg'],
            ],
        ];

        foreach ($products as $p) {
            $slug = \Illuminate\Support\Str::slug($p['name']);
            Product::firstOrCreate(['slug' => $slug], array_merge($p, ['slug' => $slug]));
        }

        $this->command->info('✅ Admin user and sample products seeded successfully.');
        $this->command->info('   Admin email: admin@elitefurniture.com');
        $this->command->info('   Admin password: Admin@1234');
    }
}
