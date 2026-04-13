<?php
namespace App\Notifications;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OtpNotification extends Notification
{
    public function __construct(private string $code, private string $type) {}

    public function via(object $notifiable): array { return ['mail']; }

    public function toMail(object $notifiable): MailMessage
    {
        [$subject, $line] = match ($this->type) {
            'email_verification' => [
                'Verify Your Email — Elite Furniture',
                'Use the code below to verify your email address.',
            ],
            'password_reset' => [
                'Reset Your Password — Elite Furniture',
                'Use this code to reset your password. Do not share it with anyone.',
            ],
            default => ['Your OTP — Elite Furniture', 'Your one-time code:'],
        };

        return (new MailMessage)
            ->subject($subject)
            ->greeting('Hello, ' . $notifiable->name . '!')
            ->line($line)
            ->line('**Your code: ' . $this->code . '**')
            ->line('This code expires in **10 minutes**.')
            ->line('If you did not request this, please ignore this email.')
            ->salutation('— Elite Furniture Team');
    }
}
