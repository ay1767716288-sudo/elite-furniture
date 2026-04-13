<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name','slug','description','price','sale_price',
        'stock','category','images','is_featured','is_active',
        'cloudinary_ids',
    ];

    protected $casts = [
        'images'        => 'array',
        'cloudinary_ids'=> 'array',
        'is_featured'   => 'boolean',
        'is_active'     => 'boolean',
        'price'         => 'float',
        'sale_price'    => 'float',
    ];

    // Scopes
    public function scopeActive($q)    { return $q->where('is_active', true); }
    public function scopeFeatured($q)  { return $q->where('is_featured', true); }
    public function scopeInStock($q)   { return $q->where('stock', '>', 0); }

    // Relations
    public function reviews()   { return $this->hasMany(Review::class); }
    public function orderItems(){ return $this->hasMany(OrderItem::class); }
    public function wishlist()  { return $this->hasMany(Wishlist::class); }
    public function cartItems() { return $this->hasMany(CartItem::class); }

    // Computed
    public function getCurrentPriceAttribute(): float
    {
        return $this->sale_price && $this->sale_price < $this->price
            ? $this->sale_price
            : $this->price;
    }

    public function getAverageRatingAttribute(): float
    {
        return round($this->reviews()->avg('rating') ?? 0, 1);
    }

    public function getDiscountPercentageAttribute(): int
    {
        if (!$this->sale_price || $this->sale_price >= $this->price) return 0;
        return (int) round((($this->price - $this->sale_price) / $this->price) * 100);
    }
}
