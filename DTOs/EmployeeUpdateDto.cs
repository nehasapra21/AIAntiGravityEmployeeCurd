using System.ComponentModel.DataAnnotations;

namespace AiAntiGravityProjectCURD.DTOs
{
    public class EmployeeUpdateDto
    {
        [Required(ErrorMessage = "Name is required")]
        [StringLength(100, MinimumLength = 2, ErrorMessage = "Name must be between 2 and 100 characters")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "Email is required")]
        [EmailAddress(ErrorMessage = "Invalid email format")]
        [StringLength(100, ErrorMessage = "Email cannot exceed 100 characters")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Department is required")]
        [StringLength(50, MinimumLength = 2, ErrorMessage = "Department must be between 2 and 50 characters")]
        public string Department { get; set; } = string.Empty;

        [Required(ErrorMessage = "Salary is required")]
        [Range(0.01, 10000000.00, ErrorMessage = "Salary must be greater than 0 and less than or equal to 10,000,000")]
        public decimal Salary { get; set; }

        [StringLength(500)]
        public string? PhotoUrl { get; set; }
    }
}
