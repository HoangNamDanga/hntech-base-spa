using HNTech.Core.Services.Interfaces;
using Microsoft.Extensions.Options;
using System.Globalization;

namespace HNTech.Core.Api.Services
{
    public sealed class TelegramNotifyOptions
    {
        public bool Enabled { get; set; }
        public string BotToken { get; set; } = string.Empty;
        public string ChatId { get; set; } = string.Empty;
        public int TimeoutSeconds { get; set; } = 5;
    }

    public sealed class TelegramBookingNotifier : ITelegramBookingNotifier
    {
        private readonly HttpClient _http;
        private readonly TelegramNotifyOptions _options;
        private readonly ILogger<TelegramBookingNotifier> _logger;

        public TelegramBookingNotifier(
            HttpClient http,
            IOptions<TelegramNotifyOptions> options,
            ILogger<TelegramBookingNotifier> logger)
        {
            _http = http;
            _options = options.Value;
            _logger = logger;
        }

        public async Task SendBookingAlertAsync(BookingAlertMessage message, CancellationToken ct = default)
        {
            var text =
                $"<b>[ĐƠN ĐẶT VÉ #{message.BookingId}]</b>\n" +
                $"<b>Tuyến:</b> {EscapeHtml(message.RouteTitle)}\n" +
                $"<b>Đón/Trả:</b> {EscapeHtml(message.PickupPoint)} → {EscapeHtml(message.DropoffPoint)}\n" +
                $"<b>Khởi hành:</b> {message.DepartDate:dd/MM/yyyy} {EscapeHtml(message.DepartTime)}\n" +
                $"<b>Ghế:</b> {message.SeatCount} vé ({EscapeHtml(message.SeatOption)})\n" +
                $"<b>Khách:</b> {EscapeHtml(message.CustomerName)} - <code>{EscapeHtml(message.PhoneNumber)}</code>";

            await PostTelegramHtmlAsync(text, $"đơn #{message.BookingId}", ct);
        }

        public async Task SendOrderAlertAsync(OrderAlertMessage message, CancellationToken ct = default)
        {
            var viCulture = CultureInfo.GetCultureInfo("vi-VN");
            var formattedTotal = message.TotalAmount.ToString("N0", viCulture);

            var paymentLabel = message.PaymentMethod?.Trim().ToUpperInvariant() switch
            {
                "COD" => "Thanh toán khi nhận (COD)",
                "BANK" or "TRANSFER" or "BANK_TRANSFER" => "Chuyển khoản ngân hàng",
                _ => string.IsNullOrWhiteSpace(message.PaymentMethod) ? "Chưa rõ" : message.PaymentMethod.Trim()
            };

            var emailText = string.IsNullOrWhiteSpace(message.Email)
                ? "Không có"
                : EscapeHtml(message.Email.Trim());

            var text =
                $"<b>[ĐƠN HÀNG SPA #{message.OrderId} - {EscapeHtml(message.OrderCode)}]</b>\n" +
                $"<b>Khách hàng:</b> {EscapeHtml(message.CustomerName)} - <code>{EscapeHtml(message.PhoneNumber)}</code>\n" +
                $"<b>Email:</b> {emailText}\n" +
                $"<b>Địa chỉ:</b> {EscapeHtml(message.ShippingAddress)}\n" +
                $"<b>Thanh toán:</b> {EscapeHtml(paymentLabel)} | <b>Tổng:</b> <b>{formattedTotal}đ</b>\n" +
                $"<b>Sản phẩm ({message.ItemCount}):</b> {EscapeHtml(message.ItemsSummary)}\n" +
                $"<b>Thời gian:</b> {message.CreatedAtVn:dd/MM/yyyy HH:mm}" +
                (string.IsNullOrWhiteSpace(message.Note)
                    ? string.Empty
                    : $"\n<b>Ghi chú:</b> {EscapeHtml(message.Note.Trim())}");

            await PostTelegramHtmlAsync(text, $"đơn hàng {message.OrderCode}", ct);
        }
        public async Task SendContactAlertAsync(ContactAlertMessage message, CancellationToken ct = default)
        {
            var text =
                $"<b>[YÊU CẦU ĐẶT LỊCH SPA #{message.RequestId}]</b>\n" +
                $"<b>Dịch vụ / Tiêu đề:</b> {EscapeHtml(message.ServiceOrSubject)}\n" +
                $"<b>Email:</b> {EscapeHtml(message.Email)}\n" +
                $"<b>Lời nhắn:</b> {EscapeHtml(message.Note)}\n" +
                $"<b>Thời gian gửi:</b> {message.SubmittedAtVn:dd/MM/yyyy HH:mm}\n" +
                $"<b>Nguồn khách:</b> {EscapeHtml(message.SourceLabel)}\n" +
                $"<b>Khách hàng:</b> {EscapeHtml(message.CustomerName)} - <code>{EscapeHtml(message.PhoneNumber)}</code>";

            await PostTelegramHtmlAsync(text, $"liên hệ Spa #{message.RequestId}", ct);
        }

        private async Task PostTelegramHtmlAsync(string text, string contextLabel, CancellationToken ct)
        {
            if (!_options.Enabled ||
                string.IsNullOrWhiteSpace(_options.BotToken) ||
                string.IsNullOrWhiteSpace(_options.ChatId))
            {
                return;
            }

            var url = $"https://api.telegram.org/bot{_options.BotToken}/sendMessage";

            using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
            cts.CancelAfter(TimeSpan.FromSeconds(Math.Max(1, _options.TimeoutSeconds)));

            try
            {
                using var res = await _http.PostAsJsonAsync(url, new
                {
                    chat_id = _options.ChatId,
                    text,
                    parse_mode = "HTML",
                    disable_web_page_preview = true
                }, cts.Token);

                if (!res.IsSuccessStatusCode)
                {
                    var body = await res.Content.ReadAsStringAsync(cts.Token);
                    _logger.LogWarning("Telegram trả {Status}: {Body}", (int)res.StatusCode, body);
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Gửi Telegram thất bại cho {Context}", contextLabel);
            }
        }

        private static string EscapeHtml(string? value) =>
            string.IsNullOrEmpty(value)
                ? string.Empty
                : value.Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;");
    }
}
