namespace Day_02.Models
{
    public class StudCourse
    {
        public int St_Id { get; set; }
        public Student Student { get; set; }

        public int Crs_Id { get; set; }
        public Course Course { get; set; }

        public int Grade { get; set; }
    }
}
