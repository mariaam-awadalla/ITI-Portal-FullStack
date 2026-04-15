using Day_02.Data;
using Day_02.Models;

namespace Day_02.Reposatoties
{
    public class UnitOfWork : IUnitOfWork
    {
        private readonly ITIDbContext _context;

        private IGenericRepository<Student> _studentRepository;
        private IGenericRepository<Department> _departmentRepository;
        private IGenericRepository<Course> _courseRepository;

        public UnitOfWork(ITIDbContext context)
        {
            _context = context;
        }

        public IGenericRepository<Student> Students
        {
            get
            {
                if (_studentRepository == null)
                    _studentRepository = new GenericRepository<Student>(_context);
                return _studentRepository;
            }
        }

        public IGenericRepository<Department> Departments
        {
            get
            {
                if (_departmentRepository == null)
                    _departmentRepository = new GenericRepository<Department>(_context);
                return _departmentRepository;
            }
        }

        public IGenericRepository<Course> Courses
        {
            get
            {
                if (_courseRepository == null)
                    _courseRepository = new GenericRepository<Course>(_context);
                return _courseRepository;
            }
        }

        public async Task<int> SaveAsync()
        {
            return await _context.SaveChangesAsync();
        }
    }
}
