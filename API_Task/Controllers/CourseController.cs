using AutoMapper;
using Day_02.DTOs;
using Day_02.Models;
using Day_02.Reposatoties;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Day_02.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CourseController : ControllerBase
    {
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public CourseController(IUnitOfWork unitOfWork, IMapper mapper)
        {
            _unitOfWork = unitOfWork;
            _mapper = mapper;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var courses = await _unitOfWork.Courses.GetAllAsync(c => c.Department);
            var data = _mapper.Map<IEnumerable<CourseDto>>(courses);
            return Ok(data);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var course = await _unitOfWork.Courses.GetByIdAsync(id, c => c.Department);
            if (course == null) return NotFound();
            var data = _mapper.Map<CourseDto>(course);
            return Ok(data);
        }

        [HttpGet("by-department/{departmentId}")]
        public async Task<IActionResult> GetByDepartment(int departmentId)
        {
            var allCourses = await _unitOfWork.Courses.GetAllAsync(c => c.Department);
            var filtered = allCourses.Where(c => c.DepartmentId == departmentId);
            var data = _mapper.Map<IEnumerable<CourseDto>>(filtered);
            return Ok(data);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateCourseDto dto)
        {
            var course = _mapper.Map<Course>(dto);
            await _unitOfWork.Courses.AddAsync(course);
            await _unitOfWork.SaveAsync();
            var created = await _unitOfWork.Courses.GetByIdAsync(course.Id, c => c.Department);
            var data = _mapper.Map<CourseDto>(created);
            return Ok(data);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, UpdateCourseDto dto)
        {
            var course = await _unitOfWork.Courses.GetByIdAsync(id, c => c.Department);
            if (course == null) return NotFound();
            _mapper.Map(dto, course);
            _unitOfWork.Courses.Update(course);
            await _unitOfWork.SaveAsync();
            var updated = await _unitOfWork.Courses.GetByIdAsync(id, c => c.Department);
            var data = _mapper.Map<CourseDto>(updated);
            return Ok(data);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var course = await _unitOfWork.Courses.GetByIdAsync(id, c => c.Department);
            if (course == null) return NotFound();
            _unitOfWork.Courses.Delete(course);
            await _unitOfWork.SaveAsync();
            return Ok(new { message = "Deleted successfully" });
        }
    }
}
