using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HNTech.Core.Api.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class UploadController : ControllerBase
    {
        private readonly IWebHostEnvironment _env;

        // Giới hạn dung lượng: 5MB
        private const long MaxFileSizeBytes = 5 * 1024 * 1024;

        private static readonly HashSet<string> AllowedExtensions = new(StringComparer.OrdinalIgnoreCase)
        {
            ".jpg", ".jpeg", ".png", ".webp", ".gif"
        };

        private static readonly HashSet<string> AllowedContentTypes = new(StringComparer.OrdinalIgnoreCase)
        {
            "image/jpeg", "image/png", "image/webp", "image/gif"
        };

        private static readonly HashSet<string> AllowedFolders = new(StringComparer.OrdinalIgnoreCase)
        {
            "general", "banners", "courses", "news", "pages", "settings"
        };

        public UploadController(IWebHostEnvironment env)
        {
            _env = env;
        }

        private string GetUploadsRootPath()
        {
            var webRoot = _env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
            return Path.GetFullPath(Path.Combine(webRoot, "uploads"));
        }

        // POST: api/upload/image?folder=courses
        [HttpPost("image")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadImage(IFormFile file, [FromQuery] string folder = "general")
        {
            if (file is null || file.Length == 0)
            {
                return BadRequest(new { message = "Vui lòng chọn file ảnh để tải lên." });
            }

            if (file.Length > MaxFileSizeBytes)
            {
                return BadRequest(new { message = "Dung lượng ảnh tối đa là 5MB." });
            }

            var ext = Path.GetExtension(file.FileName);
            if (string.IsNullOrWhiteSpace(ext) || !AllowedExtensions.Contains(ext))
            {
                return BadRequest(new { message = "Định dạng ảnh không hỗ trợ. Chỉ chấp nhận: .jpg, .jpeg, .png, .webp, .gif." });
            }

            if (!AllowedContentTypes.Contains(file.ContentType))
            {
                return BadRequest(new { message = "Content-Type của file không hợp lệ." });
            }

            var safeFolder = AllowedFolders.Contains(folder.Trim())
                ? folder.Trim().ToLowerInvariant()
                : "general";

            var uploadsRoot = GetUploadsRootPath();
            var uploadDir = Path.Combine(uploadsRoot, safeFolder);
            Directory.CreateDirectory(uploadDir);

            var fileName = $"{Guid.NewGuid():N}{ext.ToLowerInvariant()}";
            var fullPath = Path.Combine(uploadDir, fileName);

            await using var stream = new FileStream(fullPath, FileMode.Create);
            await file.CopyToAsync(stream);

            var relativeUrl = $"/uploads/{safeFolder}/{fileName}";
            var fullUrl = $"{Request.Scheme}://{Request.Host}{relativeUrl}";

            return Ok(new
            {
                fileName,
                folder = safeFolder,
                url = relativeUrl,
                fullUrl,
                size = file.Length
            });
        }

        // DELETE: api/upload?path=/uploads/courses/abc123.jpg
        [HttpDelete]
        public IActionResult DeleteImage([FromQuery] string path)
        {
            if (string.IsNullOrWhiteSpace(path))
            {
                return BadRequest(new { message = "Vui lòng truyền đường dẫn file cần xóa." });
            }

            // Hỗ trợ cả dạng "/uploads/courses/abc.jpg" lẫn full URL "https://domain/uploads/courses/abc.jpg"
            var cleanPath = path.Trim();
            if (Uri.TryCreate(cleanPath, UriKind.Absolute, out var uri))
            {
                cleanPath = uri.AbsolutePath;
            }

            cleanPath = cleanPath.Replace('\\', '/').TrimStart('/');

            // Bắt buộc phải nằm trong "uploads/"
            if (!cleanPath.StartsWith("uploads/", StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest(new { message = "Đường dẫn file không hợp lệ." });
            }

            var relativeSubPath = cleanPath["uploads/".Length..];
            var uploadsRoot = GetUploadsRootPath();
            var targetFullPath = Path.GetFullPath(Path.Combine(uploadsRoot, relativeSubPath));

            // Chống path traversal: đảm bảo file đích nằm gọn bên trong thư mục uploadsRoot
            if (!targetFullPath.StartsWith(uploadsRoot + Path.DirectorySeparatorChar, StringComparison.Ordinal))
            {
                return BadRequest(new { message = "Đường dẫn file không được phép." });
            }

            if (!System.IO.File.Exists(targetFullPath))
            {
                return NotFound(new { message = "Không tìm thấy file ảnh." });
            }

            System.IO.File.Delete(targetFullPath);
            return NoContent();
        }
    }
}