using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using AiAntiGravityProjectCURD.Data;
using AiAntiGravityProjectCURD.DTOs;
using AiAntiGravityProjectCURD.Models;

namespace AiAntiGravityProjectCURD.Services
{
    public class AuthService : IAuthService
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private const string CookieName = "access_token";

        public AuthService(AppDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public async Task<(bool Success, string Message, UserResponseDto? User)> RegisterAsync(RegisterRequest request)
        {
            var trimmedUsername = request.Username.Trim();
            var trimmedEmail = request.Email.Trim().ToLowerInvariant();

            if (await _context.Users.AnyAsync(u => u.Username.ToLower() == trimmedUsername.ToLower()))
            {
                return (false, "Username is already taken.", null);
            }

            if (await _context.Users.AnyAsync(u => u.Email.ToLower() == trimmedEmail))
            {
                return (false, "Email is already registered.", null);
            }

            var passwordHash = BCrypt.Net.BCrypt.HashPassword(request.Password);

            var user = new User
            {
                Username = trimmedUsername,
                Email = trimmedEmail,
                PasswordHash = passwordHash,
                Role = "User",
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            var userDto = new UserResponseDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role
            };

            return (true, "Registration successful.", userDto);
        }

        public async Task<(bool Success, string Message, UserResponseDto? User)> LoginAsync(LoginRequest request, HttpResponse response)
        {
            var trimmedIdentifier = request.UsernameOrEmail.Trim().ToLowerInvariant();

            var user = await _context.Users.FirstOrDefaultAsync(u =>
                u.Username.ToLower() == trimmedIdentifier ||
                u.Email.ToLower() == trimmedIdentifier);

            if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            {
                return (false, "Invalid username/email or password.", null);
            }

            var token = GenerateJwtToken(user);
            var expirationMinutes = _configuration.GetValue<int>("Jwt:ExpirationMinutes", 30);

            var isProductionOrHttps = response.HttpContext.Request.IsHttps || 
                                      string.Equals(response.HttpContext.Request.Headers["X-Forwarded-Proto"].ToString(), "https", StringComparison.OrdinalIgnoreCase) ||
                                      !response.HttpContext.Request.Host.Host.Contains("localhost");

            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = isProductionOrHttps,
                SameSite = isProductionOrHttps ? SameSiteMode.None : SameSiteMode.Lax,
                Path = "/",
                Expires = DateTimeOffset.UtcNow.AddMinutes(expirationMinutes),
                IsEssential = true
            };

            response.Cookies.Append(CookieName, token, cookieOptions);

            var userDto = new UserResponseDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role
            };

            return (true, "Login successful.", userDto);
        }

        public void Logout(HttpResponse response)
        {
            var isProductionOrHttps = response.HttpContext.Request.IsHttps || 
                                      string.Equals(response.HttpContext.Request.Headers["X-Forwarded-Proto"].ToString(), "https", StringComparison.OrdinalIgnoreCase) ||
                                      !response.HttpContext.Request.Host.Host.Contains("localhost");

            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = isProductionOrHttps,
                SameSite = isProductionOrHttps ? SameSiteMode.None : SameSiteMode.Lax,
                Path = "/"
            };

            response.Cookies.Delete(CookieName, cookieOptions);
        }

        public async Task<UserResponseDto?> GetCurrentUserAsync(ClaimsPrincipal principal)
        {
            var userIdClaim = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !int.TryParse(userIdClaim, out var userId))
            {
                return null;
            }

            var user = await _context.Users.FindAsync(userId);
            if (user == null)
            {
                return null;
            }

            return new UserResponseDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role
            };
        }

        private string GenerateJwtToken(User user)
        {
            var secretKey = _configuration["Jwt:SecretKey"] ?? throw new InvalidOperationException("JWT SecretKey is not configured.");
            var issuer = _configuration["Jwt:Issuer"] ?? "EmployeeManagementApi";
            var audience = _configuration["Jwt:Audience"] ?? "EmployeeManagementApp";
            var expirationMinutes = _configuration.GetValue<int>("Jwt:ExpirationMinutes", 30);

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var token = new JwtSecurityToken(
                issuer: issuer,
                audience: audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(expirationMinutes),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
