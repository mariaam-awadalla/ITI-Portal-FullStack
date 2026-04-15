using Day_02.Models;

namespace Day_02.Reposatoties
{
    public interface IUnitOfWork
    {
        IGenericRepository<Student> Students { get; }
        IGenericRepository<Department> Departments { get; }
        IGenericRepository<Course> Courses { get; }

        Task<int> SaveAsync();
    }
}
