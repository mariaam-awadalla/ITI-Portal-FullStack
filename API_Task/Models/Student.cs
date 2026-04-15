namespace Day_02.Models
{
    public class Student
    {
        public int Id { get; set; }
        public string St_Fname { get; set; }
        public string St_Lname { get; set; }
        public string St_Address { get; set; }
        public int St_Age { get; set; }


        public int DepartmentId { get; set; }
        public Department Department { get; set; }
        public int? St_super { get; set; }
        public Student Supervisor { get; set; }
        public ICollection<Student> SubStudents { get; set; }
        public ICollection<StudCourse> StudCourses { get; set; }
        public ApplicationUser User { get; set; }

    }
}
