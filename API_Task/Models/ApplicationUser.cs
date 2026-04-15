using Microsoft.AspNetCore.Identity;

namespace Day_02.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string FullName { get; set; }

        public int? StudentId { get; set; }
        public Student Student { get; set; }
    }
}
