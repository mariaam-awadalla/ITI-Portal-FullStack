using AutoMapper;
using Day_02.Data;
using Day_02.DTOs;
using Day_02.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Day_02.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DepartmentController : ControllerBase
    {
        private readonly ITIDbContext _context;
        private readonly IMapper _mapper;

        public DepartmentController(ITIDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        [HttpGet]
        public IActionResult GetAll(int page = 1, int pageSize = 10, string search = "")
        {
            var query = _context.Departments
                .Include(d => d.Manager).Include(d => d.Students)
                .Include(d => d.Instructors).Include(d => d.Courses).AsQueryable();
            if (!string.IsNullOrEmpty(search))
                query = query.Where(d => d.Dept_Name.Contains(search));
            var total = query.Count();
            var departments = query.Skip((page - 1) * pageSize).Take(pageSize).ToList();
            var result = _mapper.Map<List<DepartmentDto>>(departments);
            return Ok(new { total, page, pageSize, data = result });
        }

        [HttpGet("{id}")]
        public IActionResult GetById(int id)
        {
            var department = _context.Departments.Include(d => d.Manager).Include(d => d.Students)
                .Include(d => d.Instructors).Include(d => d.Courses).FirstOrDefault(d => d.Id == id);
            if (department == null) return NotFound();
            var result = _mapper.Map<DepartmentDto>(department);
            return Ok(result);
        }
        [Authorize(Roles = "Admin")]
        [HttpGet("{id}/courses")]
        public IActionResult GetDepartmentCourses(int id)
        {
            var department = _context.Departments.Find(id);
            if (department == null) return NotFound();
            var courses = _context.Courses.Include(c => c.Department).Where(c => c.DepartmentId == id).ToList();
            var result = _mapper.Map<List<CourseDto>>(courses);
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public IActionResult Create(CreateDepartmentDto dto)
        {
            var department = _mapper.Map<Department>(dto);
            _context.Departments.Add(department);
            _context.SaveChanges();
            return Ok(department);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public IActionResult Update(int id, UpdateDepartmentDto dto)
        {
            var department = _context.Departments.Find(id);
            if (department == null) return NotFound();
            _mapper.Map(dto, department);
            _context.SaveChanges();
            return Ok(department);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public IActionResult Delete(int id)
        {
            var department = _context.Departments.Find(id);
            if (department == null) return NotFound();
            _context.Departments.Remove(department);
            _context.SaveChanges();
            return Ok(new { message = "Deleted successfully" });
        }
    }
}
