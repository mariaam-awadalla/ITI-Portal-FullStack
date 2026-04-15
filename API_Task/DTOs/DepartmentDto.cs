namespace Day_02.DTOs
{
    public class DepartmentDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public string Location { get; set; }

        public string ManagerName { get; set; }

        public int StudentsCount { get; set; }
        public int InstructorsCount { get; set; }
        public int CoursesCount { get; set; }
    }
}
