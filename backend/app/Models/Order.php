<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = [
        'user_id','order_number','status','subtotal',
        'shipping_cost','total','shipping_address','notes',
    ];

    protected $casts = [
        'shipping_address' => 'array',
        'subtotal'         => 'float',
        'shipping_cost'    => 'float',
        'total'            => 'float',
    ];

    const STATUS_PENDING   = 'pending';
    const STATUS_CONFIRMED = 'confirmed';
    const STATUS_SHIPPED   = 'shipped';
    const STATUS_DELIVERED = 'delivered';
    const STATUS_CANCELLED = 'cancelled';

    public function user()       { return $this->belongsTo(User::class); }
    public function items()      { return $this->hasMany(OrderItem::class); }

    public static function generateOrderNumber(): string
    {
        return 'ELF-' . strtoupper(substr(md5(uniqid()), 0, 8));
    }
}
