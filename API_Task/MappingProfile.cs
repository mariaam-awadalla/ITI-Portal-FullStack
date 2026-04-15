using AutoMapper;
using Day_02.DTOs;
using Day_02.Models;

namespace Day_02
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // Student mappings
            CreateMap<Student, StudentDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Id))
                .ForMember(dest => dest.FullName, opt => opt.MapFrom(src => src.St_Fname + " " + src.St_Lname))
                .ForMember(dest => dest.Address, opt => opt.MapFrom(src => src.St_Address))
                .ForMember(dest => dest.Age, opt => opt.MapFrom(src => src.St_Age))
                .ForMember(dest => dest.DepartmentId, opt => opt.MapFrom(src => src.DepartmentId))
                .ForMember(dest => dest.DepartmentName, opt => opt.MapFrom(src => src.Department != null ? src.Department.Dept_Name : null))
                .ForMember(dest => dest.Email, opt => opt.MapFrom(src => src.User != null ? src.User.Email : null));
            CreateMap<CreateStudentDto, Student>()
                .ForMember(dest => dest.User, opt => opt.Ignore())
                .ForMember(dest => dest.Id, opt => opt.Ignore());
            CreateMap<UpdateStudentDto, Student>()
                .ForMember(dest => dest.Id, opt => opt.Ignore());

            // Department mappings
            CreateMap<Department, DepartmentDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Id))
                .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.Dept_Name))
                .ForMember(dest => dest.Description, opt => opt.MapFrom(src => src.Dept_Desc))
                .ForMember(dest => dest.Location, opt => opt.MapFrom(src => src.Dept_Location))
                .ForMember(dest => dest.ManagerName, opt => opt.MapFrom(src => src.Manager != null ? src.Manager.Ins_Name : null))
                .ForMember(dest => dest.StudentsCount, opt => opt.MapFrom(src => src.Students != null ? src.Students.Count : 0))
                .ForMember(dest => dest.InstructorsCount, opt => opt.MapFrom(src => src.Instructors != null ? src.Instructors.Count : 0))
                .ForMember(dest => dest.CoursesCount, opt => opt.MapFrom(src => src.Courses != null ? src.Courses.Count : 0));
            CreateMap<CreateDepartmentDto, Department>()
                .ForMember(dest => dest.ManagerId, opt => opt.MapFrom(src => src.Dept_Manager));
            CreateMap<UpdateDepartmentDto, Department>()
                .ForMember(dest => dest.ManagerId, opt => opt.MapFrom(src => src.Dept_Manager));

            // Course mappings (NEW)
            CreateMap<Course, CourseDto>()
                .ForMember(dest => dest.Id, opt => opt.MapFrom(src => src.Id))
                .ForMember(dest => dest.Name, opt => opt.MapFrom(src => src.Crs_Name))
                .ForMember(dest => dest.Duration, opt => opt.MapFrom(src => src.Crs_Duration))
                .ForMember(dest => dest.DepartmentName, opt => opt.MapFrom(src => src.Department != null ? src.Department.Dept_Name : null))
                .ForMember(dest => dest.DepartmentId, opt => opt.MapFrom(src => src.DepartmentId));
            CreateMap<CreateCourseDto, Course>();
            CreateMap<UpdateCourseDto, Course>();
        }
    }
}
