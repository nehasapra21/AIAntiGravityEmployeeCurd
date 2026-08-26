namespace AiAntiGravityProjectCURD.DTOs
{
    public class LoginResponse
    {
        public string Message { get; set; } = "Login successful";
        public UserResponseDto User { get; set; } = new();
    }
}
