using System.Security.Claims;
using AiAntiGravityProjectCURD.DTOs;
using AiAntiGravityProjectCURD.Models;
using Microsoft.AspNetCore.Http;

namespace AiAntiGravityProjectCURD.Services
{
    public interface IAuthService
    {
        Task<(bool Success, string Message, UserResponseDto? User)> RegisterAsync(RegisterRequest request);
        Task<(bool Success, string Message, UserResponseDto? User)> LoginAsync(LoginRequest request, HttpResponse response);
        void Logout(HttpResponse response);
        Task<UserResponseDto?> GetCurrentUserAsync(ClaimsPrincipal principal);
    }
}
