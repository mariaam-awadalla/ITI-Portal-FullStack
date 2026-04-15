namespace Day_02.Models
{
    public class Course
    {
        public int Id { get; set; }
        public string Crs_Name { get; set; }
        public int Crs_Duration { get; set; }


        // Add Department relationship so courses can be added from within a department
        public int DepartmentId { get; set; }
        public Department Department { get; set; }

        public ICollection<StudCourse> StudCourses { get; set; }
        public ICollection<InsCourse> InsCourses { get; set; }
    }
}
