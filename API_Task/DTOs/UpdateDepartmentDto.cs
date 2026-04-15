namespace Day_02.DTOs
{
    public class UpdateDepartmentDto
    {
        public string Dept_Name { get; set; }
        public string Dept_Desc { get; set; }
        public string Dept_Location { get; set; }

        public int? Dept_Manager { get; set; }
    }
}
