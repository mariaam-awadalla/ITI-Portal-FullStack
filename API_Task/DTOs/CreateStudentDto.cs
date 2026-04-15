namespace Day_02.DTOs
{
    public class CreateStudentDto
    {
        public string St_Fname { get; set; }
        public string St_Lname { get; set; }
        public string St_Address { get; set; }
        public int St_Age { get; set; }
        public int DepartmentId { get; set; }

        // Identity fields - to create user account and link it
        public string Email { get; set; }
        public string Password { get; set; }
    }
}
