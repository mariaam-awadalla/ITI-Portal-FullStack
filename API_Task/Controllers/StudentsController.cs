using AutoMapper;
using Day_02.Data;
using Day_02.DTOs;
using Day_02.Models;
using Day_02.Reposatoties;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Day_02.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class StudentsController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ITIDbContext _context;

        public StudentsController(IUnitOfWork unitOfWork, IMapper mapper, UserManager<ApplicationUser> userManager, ITIDbContext context)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
            _userManager = userManager;
            _context = context;
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll()
        {
            var students = await _unitOfWork.Students.GetAllAsync(s => s.Department, s => s.User);
            var data = _mapper.Map<IEnumerable<StudentDto>>(students);
            return Ok(data);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var student = await _unitOfWork.Students.GetByIdAsync(id, s => s.Department, s => s.User);
            if (student == null) return NotFound();
            var data = _mapper.Map<StudentDto>(student);
            return Ok(data);
        }

        // Student views own profile
        [HttpGet("my-profile")]
        public async Task<IActionResult> GetMyProfile()
        {
            var userId = User.FindFirst("uid")?.Value;
            if (userId == null) return Unauthorized();

            var appUser = await _userManager.FindByIdAsync(userId);
            if (appUser?.StudentId == null) return NotFound(new { message = "No student profile linked" });

            var student = await _context.Students
                .Include(s => s.Department)
                .ThenInclude(d => d.Courses)
                .Include(s => s.StudCourses)
                .ThenInclude(sc => sc.Course)
                .Include(s => s.User)
                .FirstOrDefaultAsync(s => s.Id == appUser.StudentId);

            if (student == null) return NotFound();

            var courses = student.Department?.Courses?.Select(c => new CourseDto
            {
                Id = c.Id,
                Name = c.Crs_Name,
                Duration = c.Crs_Duration,
                DepartmentId = c.DepartmentId,
                DepartmentName = student.Department.Dept_Name
            }).ToList() ?? new List<CourseDto>();

            return Ok(new
            {
                id = student.Id,
                fullName = student.St_Fname + " " + student.St_Lname,
                email = appUser.Email,
                address = student.St_Address,
                age = student.St_Age,
                departmentId = student.DepartmentId,
                departmentName = student.Department?.Dept_Name,
                departmentDescription = student.Department?.Dept_Desc,
                departmentLocation = student.Department?.Dept_Location,
                courses
            });
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Add(CreateStudentDto dto)
        {
            var student = _mapper.Map<Student>(dto);
            await _unitOfWork.Students.AddAsync(student);
            await _unitOfWork.SaveAsync();

            var user = new ApplicationUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                FullName = dto.St_Fname + " " + dto.St_Lname,
                StudentId = student.Id
            };
            var result = await _userManager.CreateAsync(user, dto.Password);
            if (!result.Succeeded)
            {
                _unitOfWork.Students.Delete(student);
                await _unitOfWork.SaveAsync();
                return BadRequest(new { message = "Failed to create user account", errors = result.Errors.Select(e => e.Description) });
            }
            await _userManager.AddToRoleAsync(user, "Student");

            var created = await _unitOfWork.Students.GetByIdAsync(student.Id, s => s.Department, s => s.User);
            var data = _mapper.Map<StudentDto>(created);
            return Ok(data);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, UpdateStudentDto dto)
        {
            var student = await _unitOfWork.Students.GetByIdAsync(id, s => s.Department, s => s.User);
            if (student == null) return NotFound();
            _mapper.Map(dto, student);
            _unitOfWork.Students.Update(student);
            await _unitOfWork.SaveAsync();
            var updated = await _unitOfWork.Students.GetByIdAsync(id, s => s.Department, s => s.User);
            var data = _mapper.Map<StudentDto>(updated);
            return Ok(data);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var student = await _unitOfWork.Students.GetByIdAsync(id, s => s.Department, s => s.User);
            if (student == null) return NotFound();
            if (student.User != null) await _userManager.DeleteAsync(student.User);
            _unitOfWork.Students.Delete(student);
            await _unitOfWork.SaveAsync();
            return Ok(new { message = "Deleted successfully" });
        }
    }
}
