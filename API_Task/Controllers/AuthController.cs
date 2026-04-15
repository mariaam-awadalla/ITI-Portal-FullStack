using Day_02.DTOs;
using Day_02.Models;
using Day_02.Reposatoties;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;
using System.Text;

namespace Day_02.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IConfiguration _config;
        private readonly IUnitOfWork _unitOfWork;

        public AuthController(UserManager<ApplicationUser> userManager, IConfiguration config, IUnitOfWork unitOfWork)
        {
            _userManager = userManager;
            _config = config;
            _unitOfWork = unitOfWork;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            var student = new Student
            {
                St_Fname = dto.FullName.Split(' ').FirstOrDefault() ?? dto.FullName,
                St_Lname = dto.FullName.Split(' ').Length > 1 ? string.Join(" ", dto.FullName.Split(' ').Skip(1)) : "",
                St_Address = dto.Address ?? "N/A",
                St_Age = dto.Age > 0 ? dto.Age : 20,
                DepartmentId = dto.DepartmentId
            };
            await _unitOfWork.Students.AddAsync(student);
            await _unitOfWork.SaveAsync();

            var user = new ApplicationUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                FullName = dto.FullName,
                StudentId = student.Id
            };
            var result = await _userManager.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
            {
                _unitOfWork.Students.Delete(student);
                await _unitOfWork.SaveAsync();
                return BadRequest(new { message = "Registration failed", errors = result.Errors.Select(e => e.Description) });
            }

            await _userManager.AddToRoleAsync(user, "Student");

            return Ok(new { message = "Account created successfully" });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var user = await _userManager.FindByEmailAsync(dto.Email);
            if (user == null || !await _userManager.CheckPasswordAsync(user, dto.Password))
                return Unauthorized(new { message = "Invalid email or password" });

            var roles = await _userManager.GetRolesAsync(user);
            var token = GenerateToken(user, roles);
            var role = roles.FirstOrDefault() ?? "Student";

            int? studentId = user.StudentId;

            return Ok(new
            {
                token,
                expiration = DateTime.Now.AddHours(1),
                fullName = user.FullName,
                email = user.Email,
                role,
                studentId
            });
        }

        private string GenerateToken(ApplicationUser user, IList<string> roles)
        {
            string key = "THIS_IS_SUPER_SECRET_KEY_12345678901234567890";
            var secertkey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
            var creds = new SigningCredentials(secertkey, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
            {
                new Claim("uid", user.Id),
                new Claim("email", user.Email),
                new Claim("fullName", user.FullName ?? ""),
                new Claim("studentId", user.StudentId?.ToString() ?? "")
            };
            foreach (var role in roles)
                claims.Add(new Claim(ClaimTypes.Role, role));

            var token = new System.IdentityModel.Tokens.Jwt.JwtSecurityToken(
                issuer: "ITI_API",
                audience: "ITI_CLIENT",
                claims: claims,
                expires: DateTime.Now.AddHours(1),
                signingCredentials: creds
            );
            return new System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
