<?php
namespace App\Notifications;
use App\Models\Order;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OrderConfirmationNotification extends Notification
{
    public function __construct(private Order $order) {}

    public function via(object $notifiable): array { return ['mail']; }

    public function toMail(object $notifiable): MailMessage
    {
        $mail = (new MailMessage)
            ->subject("Order Confirmed #{$this->order->order_number} — Elite Furniture")
            ->greeting("Hello, {$notifiable->name}!")
            ->line("Your order **#{$this->order->order_number}** has been placed successfully.")
            ->line("**Order Summary:**");

        foreach ($this->order->items as $item) {
            $mail->line("- {$item->product_name} × {$item->quantity} — EGP " . number_format($item->total_price, 2));
        }

        return $mail
            ->line("**Total: EGP " . number_format($this->order->total, 2) . "**")
            ->line("Payment method: Cash on Delivery")
            ->line("We will contact you to confirm delivery.")
            ->salutation('— Elite Furniture Team');
    }
}
