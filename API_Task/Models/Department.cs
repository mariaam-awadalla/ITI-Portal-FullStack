namespace Day_02.Models
{
    public class Department
    {
        public int Id { get; set; }
        public string Dept_Name { get; set; }
        public string Dept_Desc { get; set; }
        public string Dept_Location { get; set; }
        public int? ManagerId { get; set; }
        public Instructor Manager { get; set; }
        public DateTime Manager_hiredate { get; set; }

        public ICollection<Student> Students { get; set; }
        public ICollection<Instructor> Instructors { get; set; }
        public ICollection<Course> Courses { get; set; }  // Added
    }
}
