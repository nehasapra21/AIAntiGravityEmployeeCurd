using Microsoft.AspNetCore.Http;
using System.ComponentModel.DataAnnotations;

namespace AiAntiGravityProjectCURD.DTOs
{
    public class PhotoUploadRequest
    {
        [Required(ErrorMessage = "File is required")]
        public IFormFile? File { get; set; }
    }
}
